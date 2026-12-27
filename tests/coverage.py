from playwright.sync_api import sync_playwright
import os,json
p=sync_playwright().start()
b=p.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),proxy={'server':os.environ['HTTPS_PROXY']} if 'HTTPS_PROXY' in os.environ else None)
page=b.new_page(service_workers='block')
page.on('pageerror',lambda e:print(e))
page.on('response',lambda r:print(r.status,r.url) if r.status>=400 else None)
page.on('requestfailed',lambda r:print(r.failure,r.url))
root='https://archaiosmagister.github.io/Analyticum/'
from pathlib import Path
if os.getenv('LOCAL'):
 def local(route):
  f=Path(route.request.url[len(root):] or 'index.html')
  route.fulfill(path=f,content_type='text/javascript' if f.suffix in ['.js','.mjs'] else None)
 page.route(root+'**',local)
page.goto(root)
for lang in ['la','grc']:
 result=page.evaluate("""async language=>{
 const api=await (await import('./cliente.mjs')).lexiconSchool()
 const books=(await import('./library.js')).default[language]
 const out=[]
 for(const [author,title,text] of books){
 const words=text.normalize('NFC').match(language==='la'?/[\\p{Script=Latin}][\\p{Script=Latin}\\p{M}]*/gu:/[\\p{Script=Greek}][\\p{Script=Greek}\\p{M}]*[’ʼ']?/gu)
 const rows=await api.analyzeWords(words,{language})
 if(rows.some(r=>r.errors.length))throw Error(JSON.stringify(rows.find(r=>r.errors.length).errors))
 out.push([author,words.length,rows.filter(r=>!r.entries.length).map(r=>r.input),rows.filter(r=>!r.entries.some(e=>e.lines.length)).map(r=>r.input)])
 }
 return out
}""",lang)
 for row in result:print(row)
 print(lang,sum(row[1] for row in result),sum(len(row[3]) for row in result))
b.close()
p.stop()
