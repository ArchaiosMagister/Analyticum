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
for text,gender,number in [('', 'femenino','singular'),('Regna sunt divisa.', 'neutro','plural'),('Oppida divisa sunt.', 'neutro','plural')]:
 if text:
  page.click('#paste')
  page.fill('textarea',text)
  page.click('#body button')
 page.get_by_text('divisa',exact=True).first.click()
 page.wait_for_selector('details[data-lemma]',timeout=120000)
 for selector,case in [('details[open]>div','nom.'),('.full>div','nominativo')]:
  marked=page.locator(selector).evaluate_all("ds=>ds.map(d=>Array.from(d.querySelectorAll('b'),b=>b.textContent)).filter(a=>a.length)")
  print(text or 'Gallia',marked)
  assert len(marked)==1 and {case,gender,number}<=set(marked[0])
 page.click('#close')
b.close()
p.stop()
