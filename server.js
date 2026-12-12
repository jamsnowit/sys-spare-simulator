// Minimal shared-state server: serves index.html and keeps ONE shared set of prices.
const http=require('http'),fs=require('fs'),path=require('path');
const PORT=process.env.PORT||3000,DIR=process.env.DATA_DIR||__dirname,FILE=path.join(DIR,'state.json');
let state={};try{state=JSON.parse(fs.readFileSync(FILE,'utf8'))}catch(e){}
http.createServer((req,res)=>{
 const u=req.url.split('?')[0];
 if(u==='/api/state'){
  res.setHeader('Cache-Control','no-store');res.setHeader('Content-Type','application/json');
  if(req.method==='GET'){res.end(JSON.stringify(state));return}
  if(req.method==='PUT'){let b='';req.on('data',c=>{b+=c;if(b.length>1e5)req.destroy()});
   req.on('end',()=>{try{const d=JSON.parse(b);
    if(!Array.isArray(d.p)||d.p.length!==7||d.p.some(x=>typeof x!=='number'||!isFinite(x)))throw 0;
    state={p:d.p,tg:+d.tg||2999900,gm:+d.gm||22,l:d.l&&typeof d.l==='object'?d.l:{},t:Date.now()};
    try{fs.writeFileSync(FILE,JSON.stringify(state))}catch(e){}
    res.end(JSON.stringify({t:state.t}))}catch(e){res.statusCode=400;res.end('{}')}});return}
  res.statusCode=405;res.end('{}');return}
 if(u==='/'||u==='/index.html'){res.setHeader('Content-Type','text/html; charset=utf-8');res.setHeader('Cache-Control','no-cache');res.end(fs.readFileSync(path.join(__dirname,'index.html')));return}
 res.statusCode=404;res.end('Not found')
}).listen(PORT,()=>console.log('listening on '+PORT));
