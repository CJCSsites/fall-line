// Dev server: rebuilds index.html from src/ on each request.
const http=require('http'),fs=require('fs'),path=require('path');
http.createServer((q,r)=>{try{if(q.url==='/t.js'){r.writeHead(200,{'Content-Type':'text/javascript'});return r.end(fs.readFileSync(process.env.TEMP+'/test.js'));}if(q.url.split('?')[0]!=='/'){r.writeHead(404);return r.end();}
delete require.cache[require.resolve('./build.js')];require('./build.js');
r.writeHead(200,{'Content-Type':'text/html','Cache-Control':'no-store'});r.end(fs.readFileSync(path.join(__dirname,'../index.html')));}catch(e){r.writeHead(500);r.end(String(e.stack));}}).listen(+process.argv[2]||5178,'127.0.0.1');
