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
for code,count,authors,query,work in [('la',347,54,'cesar galias','phi0448.phi001.perseus-lat2'),('grc',772,91,'homero iliada','tlg0012.tlg001.perseus-grc2')]:
 page.click('#'+code)
 page.click('#library')
 page.wait_for_selector('.author')
 print(page.inner_text('#matches'))
 assert page.locator('.author').count()==authors
 assert page.locator('.work').count()==count
 page.fill('.filters input',query)
 page.click('[data-id="'+work+'"]')
 page.wait_for_selector('#pager:not([hidden]),.failure',timeout=90000)
 assert not page.locator('.failure').count()
 print(page.inner_text('#title'),page.locator('#parts option').count(),page.inner_text('#doc')[:130])
 old=page.inner_text('#doc')
 page.click('#next')
 assert page.inner_text('#doc')!=old
 page.click('#prev')
 assert page.inner_text('#doc')==old
 page.locator('#doc span').nth(4).click()
 page.wait_for_selector('details[data-lemma]',timeout=120000)
 print(page.inner_text('#body')[:95])
 page.click('#close')
page.click('#la')
assert 'Galias' in page.inner_text('#title')
b.close()
p.stop()
