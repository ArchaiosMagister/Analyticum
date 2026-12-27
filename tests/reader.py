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
for width in [320,360,600,960,1280]:
 page.set_viewport_size(dict(width=width,height=740))
 assert page.evaluate('document.body.scrollWidth <= innerWidth'),width
page.click('#menu')
page.get_by_text('OLED',exact=True).click()
page.reload()
page.wait_for_selector('body.oled')
assert page.evaluate('getComputedStyle(document.body).backgroundColor')=='rgb(0, 0, 0)'
for code in ['grc','la']:
 page.click('#'+code)
 page.click('#library')
 page.click('#extracts summary')
 assert page.locator('.book').count()==6
 page.locator('.book').nth(1).click()
 print(page.inner_text('#title'))
page.click('#paste')
page.fill('textarea','institutis oppidum')
page.click('#body button')
for w in ['institutis','oppidum']:
 page.get_by_text(w,exact=True).first.click()
 page.wait_for_selector('details[data-lemma]',timeout=120000)
 print(page.inner_text('#body'))
 assert ('dat. / abl., m. / f. / n., plural' if w=='institutis' else 'nom. / voc. / ac., neutro, singular') in page.inner_text('#body')
 page.locator('.full summary').first.click()
 page.click('#close')
page.click('#paste')
page.fill('textarea','Caesar ab oris ad urbem venit. Poeta moenia.')
page.click('#body button')
assert page.inner_text('#doc')=='Cæsar ab oris ad urbem venit. Poeta mœnia.'
for word,expected in [('Cæsar','Cæsar'),('oris','abl.'),('urbem','acusativo')]:
 page.get_by_text(word,exact=True).first.click()
 page.wait_for_selector('details[data-lemma]',timeout=120000)
 if word=='Cæsar':
  assert expected in page.inner_text('#body')
 else:
  assert expected in page.locator('details[open]>div>b').all_text_contents()
  assert 'underline' in page.locator('.chosen').first.evaluate('el=>getComputedStyle(el).textDecoration')
 page.click('#close')
b.close()
p.stop()
