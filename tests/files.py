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
page.set_viewport_size(dict(width=1150,height=680))
page.set_viewport_size(dict(width=360,height=740))
import tempfile
tmp=tempfile.TemporaryDirectory()
folder=Path(tmp.name)
from docx import Document
from reportlab.pdfgen.canvas import Canvas
from zipfile import ZipFile
d=Document()
d.add_paragraph('Gallia est')
d.save(str(folder)+'/a.docx')
c=Canvas(str(folder)+'/a.pdf')
c.drawString(40,500,'Gallia est')
c.save()
with ZipFile(str(folder)+'/a.epub','w') as z:
 z.writestr('META-INF/container.xml','<container><rootfile full-path="Book/content.opf"/></container>')
 z.writestr('Book/content.opf','<package><manifest><item id="a" href="ch.html"/></manifest><spine><itemref idref="a"/></spine></package>')
 z.writestr('Book/ch.html','<p>Gallia est</p>')
for ext in ['txt','html','docx','pdf','epub']:
 path=str(folder)+'/a.'+ext
 if ext in ['txt','html']:open(path,'w').write('Gallia est')
 page.set_input_files('#file',path)
 page.wait_for_function("document.querySelector('#title').textContent==='a."+ext+"'",timeout=5000)
 print(ext,page.inner_text('#doc'))
 assert page.inner_text('#doc').strip()=='Gallia est'
page.click('#grc')
page.click('#paste')
page.fill('textarea','λόγος')
page.click('#body button')
page.click('#la')
assert page.inner_text('#doc').strip()=='Gallia est'
page.click('#grc')
assert page.inner_text('#doc')=='λόγος'
b.close()
p.stop()
tmp.cleanup()
