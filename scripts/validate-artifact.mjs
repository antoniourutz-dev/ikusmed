import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import worker from '../dist/server/index.mjs'
import handler from '../api/consulta.mjs'
const config=JSON.parse(readFileSync('vercel.json','utf8'))
assert.equal(config.outputDirectory,'web')
const headers=Object.fromEntries(config.headers.find(x=>x.source==='/(.*)').headers.map(x=>[x.key.toLowerCase(),x.value]))
const meta=readFileSync('web/index.html','utf8').match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)?.[1]
assert(meta&&headers['content-security-policy']===meta+"; frame-ancestors 'self'")
assert.equal(headers['x-content-type-options'],'nosniff')
assert.equal(headers['referrer-policy'],'no-referrer')

assert.equal(typeof worker.fetch,'function')
assert.equal(typeof handler,'function')
console.log('Vercel · web y función de consulta válidas')
