const labels={book:'Libro',chapter:'Capítulo',poem:'Poema',letter:'Carta',speech:'Discurso',ode:'Oda',act:'Acto',scene:'Escena',section:'Sección',fragment:'Fragmento',episode:'Episodio',song:'Canto',part:'Parte',play:'Drama'}
const skip=new Set('note bibl figure fw interp pb cb rdg teiHeader castList'.split(' '))
const blocks=new Set('p ab head speaker sp lg l item row quote argument opener closer'.split(' '))

// Extract text, never inject the remote markup into the reader.
export function parseTEI(xml){
 const doc=new DOMParser().parseFromString(xml,'application/xml')
 const bodies=doc.getElementsByTagNameNS('*','body')
 if(doc.querySelector('parsererror')||!bodies.length)throw Error('TEI inválido')
 const pages=[]
 let text='',label='',part=0,chapter='',reference=''
 function flush(){
  if(text.trim())pages.push({label:(label||'Texto')+(part?' · '+(part+1):''),text:text.trim().normalize('NFC')})
  text=''
 }
 function boundary(line=false){
  text=text.trimEnd()
  if(text.length>=12000){flush();part++}
  else if(text)text+=line?'\n':'\n\n'
 }
 function walk(node,depth=0){
  if(node.nodeType===3||node.nodeType===4){
   let s=node.data.replace(/\s+/gu,' ')
   if(!text||/\s$/u.test(text))s=s.trimStart()
   if(reference&&s.trim()){text+=reference+' ';reference=''}
   text+=s
   return
  }
  if(node.nodeType!==1)return
  const tag=node.localName
  if(skip.has(tag))return
  if(tag==='choice'||tag==='app'){
   const child=Array.from(node.children).find(c=>['corr','reg','expan','lem'].includes(c.localName))
   if(child||node.firstElementChild)walk(child||node.firstElementChild,depth)
   return
  }
  if(tag==='gap'){text+=' … ';return}
  if(tag==='lb'){if(node.getAttribute('break')!=='no')text+=' ';return}
  const division=/^div\d*$/u.test(tag)&&node.getAttribute('type')!=='edition'
  const type=(node.getAttribute('subtype')||node.getAttribute('type')||'').toLowerCase()
  const n=node.getAttribute('n')
  if(division&&depth===0&&n&&!['section','line','card','verse'].includes(type)){
   flush()
   label=(labels[type]||'Parte')+' '+n
   part=0
   chapter=reference=''
  }
  if(division||blocks.has(tag))boundary(tag==='l')
  if(division&&n&&depth>0){
   if(type==='chapter')chapter=n
   if(['chapter','section','poem','letter'].includes(type)){
    reference='['+(type==='section'&&chapter?chapter+'.':'')+n+']'
   }
  }
  if(tag==='supplied'||tag==='add')text+='⟨'
  if(tag==='del')text+='['
  for(let child=node.firstChild;child;child=child.nextSibling)walk(child,depth+Number(division))
  if(tag==='supplied'||tag==='add')text+='⟩'
  if(tag==='del')text+=']'
  if(tag==='w'||tag==='cell')text+=' '
  if(blocks.has(tag))boundary(tag==='l')
 }
 for(const body of bodies)walk(body)
 flush()
 if(!pages.length)throw Error('Obra vacía')
 return pages
}

const storeName='analyticum-perseus-2'
export async function savedBooks(){
 try{return new Set((await (await caches.open(storeName)).keys()).map(r=>r.url))}
 catch{return new Set()}
}
export async function openEdition(catalog,row,signal){
 const key=catalog.raw+row[1]
 let cache
 try{
  cache=await caches.open(storeName)
  const saved=await cache.match(key)
  if(saved)return await saved.json()
 }catch{}
 for(const base of [catalog.raw,catalog.base]){
  try{
   const response=await fetch(base+row[1],{signal:AbortSignal.any([signal,AbortSignal.timeout(35000)]),credentials:'omit'})
   if(!response.ok)continue
   const pages=parseTEI(await response.text())
   if(cache)await cache.put(key,new Response(JSON.stringify(pages))).catch(()=>{})
   return pages
  }catch{if(signal.aborted)break}
 }
 throw Error('No se pudo abrir la obra desde Perseus. Comprueba la conexión y vuelve a intentarlo.')
}

const catalogs={}
export async function catalogFor(lang){
 if(!catalogs[lang]){
  const r=await fetch('catalogs/'+lang+'.json')
  if(!r.ok)throw Error('Catálogo no disponible')
  catalogs[lang]=await r.json()
 }
 return catalogs[lang]
}
