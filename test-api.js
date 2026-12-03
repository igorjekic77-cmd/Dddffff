'use strict';
const assert = require('node:assert/strict');
const {handler} = require('./netlify/functions/ai');
const catalog = require('./catalog.json');
const order = {orders:[{customer:'Test',date:'',items:[{raw:'4806 3 kom',code:'4806',qty:3}]}]};
const invoke = async (method='POST',code='test-only',body={provider:'auto',text:'4806 3 kom'},extra={}) => {
 const r=await handler({httpMethod:method,headers:{'X-App-Code':code},body:JSON.stringify(body),...extra});
 return {...r,json:JSON.parse(r.body)};
};
(async()=>{
 assert.equal(catalog.length,79);
 delete process.env.APP_ACCESS_CODE;delete process.env.OPENAI_API_KEY;delete process.env.GEMINI_API_KEY;
 assert.equal((await invoke()).statusCode,503);
 process.env.APP_ACCESS_CODE='test-only';process.env.OPENAI_API_KEY='mock-openai';process.env.GEMINI_API_KEY='mock-gemini';
 const health=await invoke('GET');assert.deepEqual(health.json,{ok:true,openai:true,gemini:true,requiresAccessCode:true,maxUploadMB:2.5});
 assert.equal((await invoke('POST','incorrect')).statusCode,401);
 assert.equal((await invoke('DELETE')).statusCode,405);
 assert.equal((await invoke('POST','test-only',{provider:'invalid',text:'x'})).statusCode,400);
 assert.equal((await invoke('POST','test-only',{}, {body:'{'})).statusCode,400);
 assert.equal((await invoke('POST','test-only',{}, {body:'x'.repeat(3900001)})).statusCode,413);
 const calls=[];
 global.fetch=async (url,opts)=>{
  calls.push(url);const input=JSON.parse(opts.body);
  if(url.includes('openai.com')){
   assert.equal(opts.headers.Authorization,'Bearer mock-openai');assert.equal(input.store,false);
   return {ok:true,json:async()=>({output_text:JSON.stringify(order)})};
  }
  assert.equal(opts.headers['x-goog-api-key'],'mock-gemini');
  return {ok:true,json:async()=>({candidates:[{content:{parts:[{text:JSON.stringify(order)}]}}]})};
 };
 for(const provider of ['openai','gemini']){const r=await invoke('POST','test-only',{provider,text:'4806 3 kom'});assert.equal(r.statusCode,200);assert.equal(r.json.providerUsed,provider);assert.equal(r.json.orders[0].items[0].qty,3);assert.equal(r.json.orders[0].items[0].code,'4806');assert.equal(r.headers['Cache-Control'],'no-store');}
 const encoded=Buffer.from(JSON.stringify({provider:'gemini',text:'4806'})).toString('base64');assert.equal((await invoke('POST','test-only',{}, {body:encoded,isBase64Encoded:true})).statusCode,200);
 const normal=global.fetch;global.fetch=async(url,opts)=>url.includes('openai.com')?{ok:false,status:500,json:async()=>({error:{message:'failure'}})}:normal(url,opts);
 assert.equal((await invoke()).json.providerUsed,'gemini');
 console.log('PASS: 79 products, missing code, health, auth, invalid requests, size limit, OpenAI, Gemini, base64 adapter, automatic fallback (mocked).');
})().catch(err=>{console.error(err);process.exitCode=1;});
