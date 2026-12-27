import {agree} from './agreement.js'
import {expandLatin} from './display.js'
import {lexiconSchool} from './cliente.mjs'
export const ready=lexiconSchool()
export async function analyze(tokens,text,language){
 const api=await ready
 if(!api)throw Error('LexiconClassicum no disponible. Recarga la página.')
 const rows=await api.analyzeWords(tokens.map(t=>language==='la'?expandLatin(t.w):t.w),{language})
 let sent=0
 const raw=tokens.map((t,i)=>{
  if(i&&/[.!?;·]|\n\n/u.test(text.slice(tokens[i-1].e,t.s)))sent++
  const cands=rows[i].entries.map((c,lid)=>({
   ...c,cat:c.pos,cats:c.pos?[c.pos]:[],proper:/^\p{Lu}/u.test(c.lemma),trad:c.meaning,
   note:c.lexicalNote===c.note?undefined:c.note,lid,language
  }))
  return {...t,i,sent,cands}
 })
 const rules=api.contextRules
 const fixed=rules.deterministicReadings(raw,text)
 const likely=rules.probabilisticReadings(raw,text,fixed)
 const ranked=api.rankSentence(raw,text,[...fixed,...likely])
 const hints=new Map([...ranked,...likely,...fixed].map(h=>[h.start,h]))
 // A less conservative case estimate may refine the leading lemma,
 // but must never override a stronger decision or reorder homonyms.
 const suggestions=api.rankSentence(raw,text,[...fixed,...likely],{profile:'full'})
 for(const h of suggestions){
  if(hints.has(h.start)||!h.case)continue
  const token=raw.find(t=>t.s===h.start)
  if(token?.cands[0]?.lid===h.lid)hints.set(h.start,{...h,tentative:true})
 }
 return raw.map((t,i)=>{
  const hint=agree(raw,i,text,hints.get(t.s)),id=hint?.lid
  if(id!=null)t.cands.sort((a,b)=>Number(b.lid===id)-Number(a.lid===id))
  return {hint,entries:t.cands,errors:rows[t.i].errors}
 })
}
