// A case alone may name more than one reading. Only complete a proposal
// with features attested together in the same LexiconClassicum analysis.
const names={Nom:'nominativo',Voc:'vocativo',Acc:'acusativo',Gen:'genitivo',Dat:'dativo',Abl:'ablativo',Loc:'locativo'}
export function agree(tokens,i,text,hint){
 const t=tokens[i],c=t.cands.find(x=>x.lid===hint?.lid)??t.cands[0]
 if(!c||c.provisional)return hint
 const code=hint?.case||hint?.evidence?.case?.label
 if(hint?.morpho)return hint
 const nom=c.morphos.filter(m=>m.includes('nominativo'))
 if(c.language==='la'&&nom.some(m=>m.includes('participio'))&&(!code||code==='Nom'||hint.tentative)){
  const numbers=new Set()
  for(const step of [-1,1]){
   for(let j=i+step;Math.abs(j-i)<=3&&tokens[j];j+=step){
    const u=tokens[j],near=tokens[j-step]
    if(u.sent!==t.sent||!/^\s+$/u.test(text.slice(Math.min(u.e,near.e),Math.max(u.s,near.s))))break
    const aux=u.cands.find(x=>x.lemma==='sum')
    if(aux){
     for(const m of aux.morphos){
      const n=m.match(/\b(singular|plural)\b/u)
      if(n&&/indicativo|subjuntivo/u.test(m))numbers.add(n[1])
     }
     break
    }
    if(!u.cands.some(x=>['a','ap'].includes(x.pos)&&x.morphos.some(m=>m.includes('nominativo'))))break
   }
  }
  if(numbers.size===1){
   const [number]=numbers
   const matches=nom.filter(m=>m.includes('participio')&&m.includes(number))
   if(matches.length===1)return {...hint,lid:c.lid,case:'Nom',morpho:matches[0]}
  }
 }
 if(!names[code])return hint
 const fits=c.morphos.filter(m=>m.includes(names[code]))
 if(fits.length===1)return {...hint,morpho:fits[0]}
 // Do not present incompatible readings as simultaneous selections.
 return fits.length>1?{lid:c.lid}:hint
}
