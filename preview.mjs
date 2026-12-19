import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve, extname, sep} from 'node:path';
const root = resolve('dist');
const types = {'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.jpg':'image/jpeg','.svg':'image/svg+xml','.txt':'text/plain','.xml':'application/xml'};
const port = Number(process.env.WRAPPEDBYPAV_PORT || 4173);
createServer(async (req,res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    const file = resolve(root,'.'+pathname+(extname(pathname)?'': pathname.endsWith('/')?'index.html':'/index.html'));
    if (!file.startsWith(root+sep)) throw new Error('Invalid path');
    const body = await readFile(file);
    res.writeHead(200,{'Content-Type':types[extname(file)] || 'application/octet-stream'}).end(body);
  } catch {
    const body = await readFile(resolve(root,'404.html')).catch(()=>Buffer.from('Run node build.ts first.'));
    res.writeHead(404,{'Content-Type':'text/html; charset=utf-8'}).end(body);
  }
}).listen(port,'127.0.0.1',() => console.log('http://127.0.0.1:'+port));

