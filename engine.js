import {lexiconSchool} from './cliente.mjs'
export const ready=lexiconSchool()
export async function analyze(tokens,text,language){
 const api=await ready
 if(!api)throw Error('LexiconClassicum no disponible. Recarga la página.')
 const rows=await api.analyzeWords(tokens.map(t=>t.w),{language})
 const raw=tokens.map((t,i)=>({...t,i,sent:0,cands:rows[i].entries.map((c,lid)=>({...c,note:c.lexicalNote===c.note?undefined:c.note,lid,language}))}))
 const hints=new Map(api.rankSentence(raw,text).map(h=>[h.start,h]))
 return raw.map(t=>{
  const id=hints.get(t.s)?.lid
  if(id!=null)t.cands.sort((a,b)=>Number(b.lid===id)-Number(a.lid===id))
  return {entries:t.cands,errors:rows[t.i].errors}
 })
}
