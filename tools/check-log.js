'use strict'
const fs=require('node:fs'),log=require('../src/log')
try{
  if(process.argv.length!==3)throw Error('Usage: node tools/check-log.js examples/synthetic.csv')
  const r=log.analyze(fs.readFileSync(process.argv[2],'utf8'))
  console.log(r.source==='demo'?'Synthetic worksheet':'Bench worksheet',r.shoe,r.contrast)
  console.log(r.total,'recorded rows',r.flags)
  console.log(r.paired,'complete pairs,',r.all,'lower on all three. B minus A.')
  console.table(r.stats)
}catch(err){console.error(err.message);process.exitCode=1}
