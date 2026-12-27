// Orthography is applied after segmentation. Never change document offsets.
export function ligatures(text){
 return text.replace(/[\p{Script=Latin}\p{M}]+/gu,word=>word.replace(/[ao]e(?!\p{M})/giu,(pair,i)=>{
  // Unmarked hiatus in frequent Greek loans and compounds of eo.
  if(i===0&&/^aer(?:$|is|i$|a$|em|e$|io|ia|um|ibus)/iu.test(word))return pair
  if(i===1&&/^(?:poe(?:t|m)|coe(?:o|i|a|u|r|x|m|g|ss|ff)|noe|boe(?:s|m))/iu.test(word))return pair
  if(i===2&&/^proe/iu.test(word))return pair
  return ({ae:'æ',oe:'œ',AE:'Æ',OE:'Œ',Ae:'Æ',Oe:'Œ'})[pair]||pair
 }))
}
export function expandLatin(text){
 return text.replaceAll('æ','ae').replaceAll('œ','oe').replaceAll('Æ','Ae').replaceAll('Œ','Oe')
}
const labels={Nom:'nominativo',Voc:'vocativo',Acc:'acusativo',Gen:'genitivo',Dat:'dativo',Abl:'ablativo',Loc:'locativo'}
const abbr={nominativo:'nom.',vocativo:'voc.',acusativo:'ac.',genitivo:'gen.',dativo:'dat.',ablativo:'abl.',locativo:'loc.',masculino:'m.',femenino:'f.',neutro:'n.'}
const traits=/\b(nominativo|vocativo|acusativo|genitivo|dativo|ablativo|locativo|masculino|femenino|neutro|singular|plural|dual|participio|infinitivo|indicativo|subjuntivo|imperativo|optativo|presente|aoristo|perfecto|imperfecto|futuro|pluscuamperfecto)\b/gu
export function selectedParts(text,hint){
 if(!hint)return []
 const raw=hint.morpho||''
 const values=new Set(raw.toLowerCase().match(traits)||[])
 const cas=labels[hint.case||hint.evidence?.case?.label]
 if(cas)values.add(cas)
 const voice=raw.match(/\b(medio[ -]pasiv|activ|pasiv|medi)(?:o|a)\b/iu)
 if(voice)values.add(voice[1].toLowerCase().replace(' ','-')+'a')
 const person=raw.match(/([123])[ª.]/u)
 if(person)values.add(person[1]+'.ª persona')
 const fields=text.split(/, | \/ | · /u)
 const chosen=[]
 for(const value of values){
  const field=fields.includes(value)?value:abbr[value]
  if(!field||!fields.includes(field))return []
  chosen.push(field)
 }
 return chosen
}

// Some noun analyses carry gender only in the school entry, not in the
// raw inflection. Complete the selection only with unanimous features.
export function completeHint(lines,hint){
 if(!hint)return hint
 const matches=lines.filter(line=>selectedParts(line.text,hint).length)
 if(!matches.length)return hint
 let morpho=hint.morpho||''
 for(const pattern of [/\b(?:masculino|femenino|neutro)\b/gu,/\b(?:singular|plural|dual)\b/gu]){
  if(morpho.match(pattern))continue
  const options=matches.map(line=>line.text.match(pattern)||[])
  const value=options[0][0]
  if(value&&options.every(a=>a.length===1&&a[0]===value))morpho+=' '+value
 }
 return {...hint,morpho}
}
