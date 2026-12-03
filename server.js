'use strict';
// Optional local development server; no third-party packages required.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const handler=require('./api/ai');
const ROOT=path.join(__dirname,'public'),PORT=Number(process.env.PORT)||3030;
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.webmanifest':'application/manifest+json'};
http.createServer(async(req,res)=>{
 try{
  const pathname=new URL(req.url,'http://localhost').pathname;
  if(pathname==='/api/ai'){
   if(req.method==='POST'){
    let input='',size=0;for await(const chunk of req){size+=chunk.length;if(size>3900000){res.writeHead(413);res.end('Preveliko');return;}input+=chunk.toString('utf8');}
    req.body=JSON.parse(input);
   }
   return handler(req,res);
  }
  const available={'/':'index.html','/index.html':'index.html','/manifest.webmanifest':'manifest.webmanifest','/sw.js':'sw.js','/icon-192.png':'icon-192.png','/icon-512.png':'icon-512.png'};
  if(!available[pathname]){res.writeHead(404);res.end('Nema datoteke');return;}
  const f=path.join(ROOT,available[pathname]);res.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream','Cache-Control':pathname==='/sw.js'?'no-cache':'max-age=300','X-Content-Type-Options':'nosniff'});fs.createReadStream(f).pipe(res);
 }catch(err){res.writeHead(400,{'Content-Type':'application/json'});res.end(JSON.stringify({error:err.message}));}
}).listen(PORT,'127.0.0.1',()=>console.log('Open http://localhost:'+PORT));
