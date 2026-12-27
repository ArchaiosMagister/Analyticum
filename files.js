const parse=(str,type='application/xml')=>new DOMParser().parseFromString(str,type)
function html(str){
 const inert=document.createElement('template')
 inert.innerHTML=str
 const doc=inert.content
 doc.querySelectorAll('script,style,noscript').forEach(n=>n.remove())
 doc.querySelectorAll('br,p,li,h1,h2,h3,div').forEach(n=>n.after('\n'))
 return doc.textContent.trim()
}
export async function read(file){
 const ext=file.name.split('.').pop().toLowerCase()
 if(ext==='txt')return file.text()
 if(['html','htm','xhtml'].includes(ext))return html(await file.text())
 const data=await file.arrayBuffer()
 if(ext==='pdf'){
  pdfjsLib.GlobalWorkerOptions.workerSrc='lib/pdf.worker.min.js'
  const pdf=await pdfjsLib.getDocument({data,isEvalSupported:false}).promise
  const pages=[]
  try{
   for(let i=1;i<=pdf.numPages;i++){
    const page=await pdf.getPage(i)
    pages.push((await page.getTextContent()).items.map(x=>x.str+(x.hasEOL?'\n':' ')).join(''))
   }
   return pages.join('\n\n')
  }finally{await pdf.destroy()}
 }
 const zip=await JSZip.loadAsync(data)
 const xml=async name=>parse(await zip.file(name).async('string'))
 if(ext==='docx'){
  const doc=await xml('word/document.xml')
  return Array.from(doc.getElementsByTagNameNS('*','p'),p=>p.textContent).join('\n\n')
 }
 const path=(await xml('META-INF/container.xml')).querySelector('rootfile').getAttribute('full-path')
 const pkg=await xml(path)
 const files=new Map(Array.from(pkg.querySelectorAll('manifest item'),n=>[n.id,n.getAttribute('href')]))
 const chapters=[]
 for(const item of pkg.querySelectorAll('spine itemref')){
  const url=new URL(files.get(item.getAttribute('idref')),new URL(path,'https://book.invalid/'))
  chapters.push(html(await zip.file(decodeURIComponent(url.pathname.slice(1))).async('string')))
 }
 return chapters.join('\n\n')
}
