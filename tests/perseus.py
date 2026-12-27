from playwright.sync_api import sync_playwright
import os,json
p=sync_playwright().start()
b=p.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),proxy={'server':os.environ['HTTPS_PROXY']} if 'HTTPS_PROXY' in os.environ else None)
page=b.new_page(service_workers='block')
page.on('pageerror',lambda e:print(e))
page.on('response',lambda r:print(r.status,r.url) if r.status>=400 else None)
page.on('requestfailed',lambda r:print(r.failure,r.url))
root='https://archaiosmagister.github.io/Analyticum/'
import re,unicodedata,subprocess
from collections import defaultdict
page.goto(root)
def key(s):
 return unicodedata.normalize('NFC',s.lower()).translate(str.maketrans('vjς','uiσ')).rstrip('0123456789')
for lang,tree,split in [('la','Latin','test'),('grc','Ancient_Greek','dev'),('grc','Ancient_Greek','test')]:
 url=f'https://raw.githubusercontent.com/UniversalDependencies/UD_{tree}-Perseus/master/{lang}_perseus-ud-{split}.conllu'
 data=subprocess.check_output(['curl','-fsSL',url]).decode()
 docs=defaultdict(list)
 offset=int(os.getenv('OFFSET','0'))
 for line in data.splitlines():
  if line.startswith('# newdoc'):doc=line.split()[-1]
  row=line.split('\t')
  if len(row)!=10 or not row[0].isdigit() or row[3]=='PUNCT':continue
  w=unicodedata.normalize('NFC',row[1])
  if re.fullmatch(r"[^\W\d_]+[’᾽']?",w) and len(docs[doc])<offset+350:docs[doc].append((w,row[2]))
 for doc,pairs in docs.items():
  pairs=pairs[offset:]
  if not pairs:continue
  entries=page.evaluate("""async ([language,words])=>{
   const api=await (await import('./cliente.mjs')).lexiconSchool()
   const rows=await api.analyzeWords(words,{language})
   if(rows.some(r=>r.errors.length))throw Error('Índices incompletos')
   return rows.map(r=>r.entries.filter(e=>e.lines.length).map(e=>e.lemma))
  }""",[lang,[w for w,g in pairs]])
  missing=[(w,g) for (w,g),a in zip(pairs,entries,strict=True) if not a]
  print(split,doc,len(pairs),len(missing),sum(key(g) in map(key,a) for (w,g),a in zip(pairs,entries)),missing)
b.close()
p.stop()
