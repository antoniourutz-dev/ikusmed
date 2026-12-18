import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import worker from '../dist/server/index.mjs'
import handler from '../api/consulta.mjs'
const config=JSON.parse(readFileSync('vercel.json','utf8'))
assert.equal(config.outputDirectory,'web')
assert.equal(typeof worker.fetch,'function')
assert.equal(typeof handler,'function')
console.log('Vercel · web y función de consulta válidas')
