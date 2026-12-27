from playwright.sync_api import sync_playwright
import os,json
p=sync_playwright().start()
b=p.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),proxy={'server':os.environ['HTTPS_PROXY']} if 'HTTPS_PROXY' in os.environ else None)
page=b.new_page(service_workers='block')
page.on('pageerror',lambda e:print(e))
page.on('response',lambda r:print(r.status,r.url) if r.status>=400 else None)
page.on('requestfailed',lambda r:print(r.failure,r.url))
root='https://archaiosmagister.github.io/Analyticum/'
cases=[
('latino','Odi et amo quare id faciam fortasse requiris','odi et amo quare is facio fortasse requiro'),
('latino','Quo usque tandem abutere Catilina patientia nostra','quo usque tandem abutor Catilina patientia noster'),
('griego','Ἄνδρα μοι ἔννεπε μοῦσα πολύτροπον ὃς μάλα πολλὰ','ἀνήρ ἐγώ ἐνέπω μοῦσα πολύτροπος ὅς μάλα πολύς'),
('griego','Ἐν ἀρχῇ ἦν ὁ λόγος καὶ ὁ λόγος ἦν πρὸς τὸν θεόν','ἐν ἀρχή εἰμί ὁ λόγος καί ὁ λόγος εἰμί πρός ὁ θεός'),
('latino','Gallia est omnis divisa in partes tres','Gallia sum omnis divido in pars tres'),
('latino','Arma virumque cano Troiae qui primus ab oris','arma vir cano Troia qui primus ab ora'),
('griego','Μῆνιν ἄειδε θεὰ Πηληϊάδεω Ἀχιλῆος','μῆνις ἀείδω θεά Πηληϊάδης Ἀχιλλεύς'),
('griego','Δαρείου καὶ Παρυσάτιδος γίγνονται παῖδες δύο','Δαρεῖος καί Παρύσατις γίγνομαι παῖς δύο'),
('latino','Carpe diem quam minimum credula postero','carpo dies quam minimum credulus posterus'),
('latino','Vivamus mea Lesbia atque amemus','vivo meus Lesbia atque amo'),
('griego','Κατέβην χθὲς εἰς Πειραιᾶ μετὰ Γλαύκωνος','καταβαίνω χθές εἰς Πειραιεύς μετά Γλαύκων'),
('griego','Ἐν ἀρχῇ ἐποίησεν ὁ θεὸς τὸν οὐρανὸν καὶ τὴν γῆν','ἐν ἀρχή ποιέω ὁ θεός ὁ οὐρανός καί ὁ γῆ')]
baseline={}
for l in ['latino','griego']:
 page.goto('https://genuensis.github.io/lector-'+l+'/')
 for lang,t,g in cases:
  if l!=lang:continue
  page.set_input_files('#fileInput',dict(name='texto.txt',mimeType='text/plain',buffer=t.encode()))
  baseline[t]=page.evaluate("""async ([l,words])=>{
 const w=new Worker(l==='latino'?'lexworker.js':'grworker.js')
 const receive=()=>new Promise((ok,no)=>{w.onmessage=e=>e.data.error||e.data.type==='error'?no(Error(e.data.message||e.data.error)):ok(e.data.result);w.onerror=no})
 await receive()
 const ask=body=>{w.postMessage({id:1,...body});return receive()}
 let rows=[]
 for(let [index,word] of words.entries()){
 const a=await ask({word}),h=l==='latino'?await ask({ctx:{words,index}}):null
 rows.push(a.sort((x,y)=>Number(y.lid===h?.lid)-Number(x.lid===h?.lid)).map(e=>e.gr||e.lemme))}
 w.terminate();return rows}""",[l,t.split()])
  print(t,baseline[t])

from pathlib import Path
if os.getenv('LOCAL'):
 def local(route):
  f=Path(route.request.url[len(root):] or 'index.html')
  route.fulfill(path=f,content_type='text/javascript' if f.suffix in ['.js','.mjs'] else None)
 page.route(root+'**',local)
page.goto(root)
import unicodedata
def key(w):
 value=unicodedata.normalize("NFC",w.lower()).replace("j","i").replace("v","u")
 return "a" if value=="ab" else value
totals=[0]*5
by_language={l:[0]*5 for l,_,_ in cases}
for l,t,g in cases:
 page.click('#la' if l=='latino' else '#grc')
 page.click('#paste')
 page.fill('textarea',t)
 page.click('#body button')
 ours=[]
 for span in page.locator('#doc span').all():
  span.click()
  page.wait_for_function("!document.querySelector('#body').textContent.includes('Consultando')",timeout=120000)
  ours.append(page.locator('details[data-lemma]').evaluate_all('ds=>ds.map(d=>d.dataset.lemma)'))
  if not ours[-1]:print(page.inner_text('#body'))
  page.click('#close')
 print(t,ours)
 for w,lemma,a,b0 in zip(t.split(),g.split(),ours,baseline[t],strict=True):
  a,b0=[list(map(key,x)) for x in [a,b0]]
  hits=[1,key(lemma) in a[:1],key(lemma) in b0[:1],key(lemma) in a,key(lemma) in b0]
  if not all(hits): print(w,lemma,hits)
  by_language[l]=[x+y for x,y in zip(by_language[l],hits)]
  totals=[x+y for x,y in zip(totals,hits)]
 print(totals)
print(by_language)
b.close()
p.stop()
