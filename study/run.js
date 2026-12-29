'use strict'
const {select}=require('./select')
const {evaluate}=require('./evaluate')
const {sweep,terminal}=require('./robust')
const {csv}=require('./lib')
const chosen=select()
console.log('Screen locked',chosen)
if(process.argv[2]!=='select'){
  csv('interactions',['holdout','stress'].flatMap(name=>evaluate(name,chosen)))
  console.log('Paired evaluation complete')
  terminal()
  sweep(chosen)
  const {photo,margins}=require('./validation')
  photo();margins(chosen)
  console.log('Sensitivity complete')
}
