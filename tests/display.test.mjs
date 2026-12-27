import test from 'node:test'
import assert from 'node:assert/strict'
import {ligatures,expandLatin,selectedParts} from '../display.js'
test('ligaduras latinas, mayúsculas e hiatos',()=>{
 const s='Caesar, puellae, moenia, POENA, poeta, poëta, coegi, coepi, –ae'
 const printed='Cæsar, puellæ, mœnia, PŒNA, poeta, poëta, coegi, cœpi, –æ'
 assert.equal(ligatures(s),printed)
 assert.equal(ligatures(printed),printed)
 assert.equal(expandLatin('Cæsar mœnia'),'Caesar moenia')
})
test('un caso no determina género ni número',()=>{
 const row='participio, dat. / abl., m. / f. / n., plural'
 assert.deepEqual(selectedParts(row,{case:'Abl'}),['abl.'])
 assert.deepEqual(selectedParts(row,{morpho:'dativo neutro plural'}),['dat.','n.','plural'])
 assert.deepEqual(selectedParts(row,{morpho:'dativo femenino singular'}),[])
 assert.deepEqual(selectedParts(row,null),[])
})
import {completeHint} from '../display.js'
test('recupera el género fijo del sustantivo sin inventar uno ambiguo',()=>{
 const rows=[{text:'sustantivo, urbs, urbis, acusativo, femenino, singular'}]
 const hint={morpho:'acusativo singular'}
 assert.equal(completeHint(rows,hint).morpho,'acusativo singular femenino')
 rows.push({text:'sustantivo, acusativo, masculino, singular'})
 assert.equal(completeHint(rows,hint).morpho,hint.morpho)
})
