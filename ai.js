'use strict';
// Adapter: Netlify Lambda event/response -> existing Prodan Tartufi gateway.
const gateway = require('../../api/ai');
exports.handler = async (event) => {
  const headers = Object.fromEntries(Object.entries(event.headers || {}).map(([k,v])=>[k.toLowerCase(),v]));
  const response = { statusCode: 200, headers: {}, body: '' };
  const res = {
    get statusCode(){return response.statusCode;},
    set statusCode(code){response.statusCode=code;},
    setHeader(name,value){response.headers[name]=String(value);},
    end(body){response.body=String(body ?? '');}
  };
  let body = event.body || '';
  if(event.isBase64Encoded) body = Buffer.from(body,'base64').toString('utf8');
  if(Buffer.byteLength(body,'utf8')>3900000) return {statusCode:413,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'},body:JSON.stringify({error:'Datoteka ili tekst su preveliki za izravnu AI obradu.'})};
  await gateway({method:event.httpMethod,headers,body},res);
  return response;
};
