import test from 'node:test'
import assert from 'node:assert/strict'
import {compact} from '../readings.js'
const lines=(...values)=>values.map(text=>({text}))
test('no combina géneros ausentes ni números distintos',()=>{
 const result=compact(lines('dativo, masculino, plural','ablativo, masculino, plural','ablativo, femenino, plural','dativo, masculino, singular'))
 assert.deepEqual(result,['dativo, masculino, plural','ablativo, m. / f., plural','dativo, masculino, singular'])
})
test('conserva dialecto, dual y tiempo verbal',()=>{
 assert.deepEqual(compact(lines('nominativo, femenino, dual · ático','vocativo, femenino, dual · ático','acusativo, femenino, dual · épico','verbo, singular, presente')),['nom. / voc., femenino, dual · ático','acusativo, femenino, dual · épico','verbo, singular, presente'])
})
