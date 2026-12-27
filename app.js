import {ligatures,selectedParts,completeHint} from './display.js'
import library from './library.js'
import {compact} from './readings.js'
const samples={la:library.la[0][2],grc:library.grc[0][2]}
import {analyze,ready} from './engine.js'
import {read} from './files.js'
const $=s=>document.querySelector(s), modal=$('dialog'), panel=$('#body'), reader=$('main')
const element=(tag,text)=>Object.assign(document.createElement(tag),{textContent:text})
const action=(text,onclick)=>Object.assign(element('button',text),{onclick})
const state={la:{},grc:{}}
let lang,active,request=0,tokens,cache
const spelling=text=>lang==='la'?ligatures(text):text
function reading(text,hint){
 const div=document.createElement('div')
 const parts=selectedParts(text,hint)
 for(const part of text.split(/(, | \/ | · )/u)){
  const value=spelling(part)
  div.append(parts.includes(part)?element('b',value):value)
 }
 return div
}
function status(msg,color){
 $('#status').textContent=msg
 $('#status').style.setProperty('--dot',color)
}
ready.then(api=>api?status('LexiconClassicum · Listo','#40905d'):status('Sin conexión con LexiconClassicum · Recarga la página','#ba4337'))
function display(next,reset=false){
 if(lang)state[lang].scroll=reader.scrollTop
 lang=next
 const item=state[lang],latin=lang==='la'
 document.body.classList.toggle('greek',!latin)
 for(const key in state)$('#'+key).setAttribute('aria-pressed',key===lang)
 $('#title').textContent=item.title||'Texto de ejemplo'
 $('aside').hidden=!!item.title
 $('#source').hidden=!!item.title&&!item.book
 $('#source b').textContent=item.book?'Biblioteca':'Texto de ejemplo'
 $('#source span').innerHTML=latin?'César, <i>De bello Gallico</i> I, 1':'Homero, <i>Odisea</i> I, 1-10'
 if(item.book)$('#source span').textContent=item.title
 const doc=$('#doc')
 doc.lang=lang
 doc.replaceChildren()
 tokens=[]
 cache=new Map()
 const text=item.text||samples[lang]
 let offset=0
 for(const part of text.split(/\n\n/)){
  const p=document.createElement('p')
  let pos=0
  for(const m of part.matchAll(latin?/[\p{Script=Latin}][\p{Script=Latin}\p{M}]*/gu:/[\p{Script=Greek}][\p{Script=Greek}\p{M}]*[’ʼ']?/gu)){
   const w=m[0],s=offset+m.index,span=element('span',spelling(w))
   span.dataset.i=tokens.length
   tokens.push({w,s,e:s+w.length})
   p.append(part.slice(pos,m.index),span)
   pos=m.index+w.length
  }
  p.append(part.slice(pos))
  doc.append(p)
  offset+=part.length+2
 }
 $('#count').textContent=tokens.length+' palabras'
 reader.scrollTop=reset?0:item.scroll||0
}
function show(title,card=false){
 request++
 modal.classList.toggle('card',card)
 modal.removeAttribute('style')
 $('h2').textContent=title
 panel.replaceChildren()
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function close(){
 modal.close()
 request++
 active?.classList.remove('active')
 active=null
}
$('#close').onclick=close
modal.oncancel=close
modal.onclick=e=>{
 const r=modal.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()
}
function place(){
 if(!active)return
 const r=active.getBoundingClientRect()
 if(innerWidth<=560){modal.style.inset='auto 0 0';return}
 modal.style.left=Math.max(8,Math.min(innerWidth-modal.offsetWidth-8,r.left))+'px'
 modal.style.top=(r.bottom+modal.offsetHeight+12<innerHeight?r.bottom+8:Math.max(5,r.top-modal.offsetHeight-8))+'px'
}
window.onresize=place
const vocab=()=>JSON.parse(localStorage.getItem('words-'+lang)||'{}')
async function lookup(word,result){
 const id=++request
 panel.textContent='Consultando LexiconClassicum…'
 place()
 try{
  const {entries,errors,hint}=await result
  if(id!==request)return
  panel.replaceChildren()
  if(errors.length)panel.append(element('small','Consulta parcial · '+errors.join(', ')))
  if(!entries.length)panel.append(element('p','Sin análisis para esta forma.'))
  for(const [i,c] of entries.entries()){
   const d=document.createElement('details')
   d.open=i===0
   d.dataset.lemma=c.lemma
   const chosen=hint?.lid===c.lid?completeHint(c.lines,hint):null
   const head=element('summary',spelling(c.head||c.lemma))
   if(chosen){
    head.className='chosen'
    head.append(element('small',chosen.tentative?'Estimación orientativa':chosen.morpho||chosen.case||chosen.evidence?.case?'Lectura sugerida':'Lema sugerido'))
   }else if(!hint&&i===0&&entries.length>1){
    head.className='chosen'
    head.append(element('small','Primera opción léxica'))
   }
   d.append(head)
   if(c.meaning)d.append(element('p',c.meaning+(c.provisional?' (provisional)':'')))
   if(c.lexicalNote)d.append(element("small",c.lexicalNote))
   const summaries=compact(c.lines)
   for(const text of summaries)d.append(reading(text,chosen))
   if(summaries.length<c.lines.length){
    const full=document.createElement('details')
    full.className='full'
    full.append(element('summary','Ver las '+c.lines.length+' lecturas'))
    for(const line of c.lines)full.append(reading(line.text,chosen))
    d.append(full)
   }
   d.append(element('small',c.source))
   const key=word+' · '+c.lemma
   d.append(action(vocab()[key]?'Quitar de vocabulario':'Guardar en vocabulario',e=>{
    const v=vocab()
    if(v[key])delete v[key]
    else v[key]=c.meaning||c.head
    localStorage.setItem('words-'+lang,JSON.stringify(v))
    e.target.textContent=v[key]?'Quitar de vocabulario':'Guardar en vocabulario'
   }))
   panel.append(d)
  }
 }catch(err){if(id===request)panel.textContent='Error de consulta. '+err.message}
 place()
}
$('#doc').onclick=e=>{
 if(!e.target.matches('span')||!getSelection().isCollapsed)return
 active=e.target
 active.classList.add('active')
 const i=+active.dataset.i,text=state[lang].text||samples[lang]
 show(spelling(tokens[i].w),true)
 const start=Math.floor(i/80)*80,map=cache
 if(!map.has(start))map.set(start,analyze(tokens.slice(start,start+80),text,lang).catch(err=>{map.delete(start);throw err}))
 lookup(tokens[i].w,map.get(start).then(rows=>rows[i-start]))
}
$('#search').onclick=()=>{
 show('Buscar una palabra')
 panel.innerHTML='<form><input required type="search" aria-label="Palabra"><button class="primary">Buscar</button></form>'
 $('input[type=search]').focus()
 $('form').onsubmit=e=>{
  e.preventDefault()
  const w=$('input[type=search]').value.trim()
  show(spelling(w))
  lookup(w,analyze([{w,s:0,e:w.length}],w,lang).then(r=>r[0]))
 }
}
$('#vocab').onclick=()=>{
 show('Mi vocabulario')
 const list=Object.entries(vocab())
 if(!list.length)panel.textContent='Guarda palabras desde su ficha de análisis.'
 for(const [k,v] of list)panel.append(element('h3',spelling(k)),element('p',v))
 if(list.length)panel.append(action('Descargar TXT',()=>{
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([list.map(x=>x.join('\t')).join('\n')]))
  a.download='vocabulario-'+lang+'.txt'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 }))
}
function replace(text,title){
 if(!text.trim())throw Error('No se encontró texto seleccionable.')
 state[lang]={text:text.trim().normalize('NFC').replace(/\r\n?/g,'\n'),title}
 close()
 display(lang,true)
}
$('#paste').onclick=()=>{
 show(lang==='la'?'Pegar texto latino':'Pegar texto griego')
 const box=document.createElement('textarea')
 box.placeholder='Escribe o pega aquí…'
 box.spellcheck=false
 box.lang=lang
 box.value=state[lang].draft??state[lang].text??''
 box.oninput=()=>state[lang].draft=box.value
 const start=action('Leer texto',()=>{if(box.value.trim())replace(box.value,'Texto pegado');else box.focus()})
 start.className='primary'
 panel.append(box,start)
 box.focus()
}
$('#open').onclick=()=>$('#file').click()
$('#file').onchange=async e=>{
 const file=e.target.files[0]
 if(!file)return
 e.target.value=''
 show('Abriendo archivo…')
 const id=request
 try{const text=await read(file);if(id===request)replace(text,file.name)}
 catch{if(id===request)show('No se pudo leer el archivo. Comprueba el formato y que contenga texto seleccionable.')}
}
$('#library').onclick=()=>{
 show(lang==='la'?'Biblioteca latina':'Biblioteca griega')
 for(const [author,title,text] of library[lang]){
  const button=action('',()=>{
   state[lang]={title:author+' · '+title,text:text.normalize('NFC'),book:true}
   close()
   display(lang,true)
  })
  button.className='book'
  button.append(element('b',author),element('span',title))
  panel.append(button)
 }
}
function theme(value){
 document.body.classList.toggle('dark',value!=='light')
 document.body.classList.toggle('oled',value==='oled')
}
$('#menu').onclick=()=>{
 show('Ajustes')
 const options=element('section','')
 options.className='themes'
 for(const [id,label] of [['light','Claro'],['dark','Oscuro'],['oled','OLED']]){
  const button=action(label,()=>{
   localStorage.theme=id
   theme(id)
   for(const choice of options.children)choice.setAttribute('aria-pressed',choice===button)
  })
  button.setAttribute('aria-pressed',id===currentTheme())
  options.append(button)
 }
 panel.append(element('p','Tema de lectura'),options,action('Volver al ejemplo',()=>{state[lang]={};close();display(lang,true)}),element('p','Analyticum · Análisis local con LexiconClassicum. La primera consulta descarga los índices del idioma.'))
}
for(const [id,n] of [['sm',-1],['big',1]])$('#'+id).onclick=()=>{
 localStorage.size=Math.min(40,Math.max(14,parseFloat(getComputedStyle($('article')).fontSize)+n))
 document.body.style.setProperty('--size',localStorage.size+'px')
}
if(localStorage.size)document.body.style.setProperty('--size',localStorage.size+'px')
const currentTheme=()=>localStorage.theme||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')
theme(currentTheme())
for(const key in state)$('#'+key).onclick=()=>{if(key!==lang)display(key)}
const resumeKey='analyticum-refresh'
let initial='la'
try{
 const saved=JSON.parse(sessionStorage.getItem(resumeKey))
 if(saved&&['la','grc'].includes(saved.lang)){
  Object.assign(state,saved.state)
  initial=saved.lang
 }
 sessionStorage.removeItem(resumeKey)
}catch{}
display(initial)
$('#refresh').onclick=async e=>{
 const button=e.currentTarget
 button.disabled=true
 try{
  status('Actualizando…','#929994')
  const response=await fetch('./',{cache:'reload'})
  if(!response.ok)throw Error()
  await response.text()
  const check=await fetch('/LexiconClassicum/engine-v1.json',{cache:'no-store'})
  if(!check.ok||!(await check.json()).revision)throw Error()
  state[lang].scroll=reader.scrollTop
  sessionStorage.setItem(resumeKey,JSON.stringify({lang,state}))
  location.reload()
 }catch(err){
  button.disabled=false
  status(err.name==='QuotaExceededError'?'Texto demasiado grande para conservarlo al actualizar.':'No se pudo actualizar. Comprueba la conexión.','#ba4337')
 }
}
