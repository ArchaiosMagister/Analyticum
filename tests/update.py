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
for width in [320,375,768,1024,1280]:
 page.set_viewport_size(dict(width=width,height=700))
 assert page.evaluate('document.body.scrollWidth <= innerWidth'),width
assert page.evaluate("document.querySelector('header img').naturalWidth>0")
for code,t in [('la','Caesar venit'),('grc','Ἐν ἀρχῇ')]:
 page.click('#'+code)
 page.click('#paste')
 page.fill('textarea',t)
 page.click('#body button')
with page.expect_navigation(timeout=25000):
 page.click('#refresh')
page.wait_for_selector('#doc span')
assert page.inner_text('#doc')=='Ἐν ἀρχῇ'
page.click('#la')
assert page.inner_text('#doc')=='Cæsar venit'
assert page.evaluate("sessionStorage.getItem('analyticum-refresh')===null")
print('Actualización verificada en ambas lenguas')
b.close()
p.stop()
