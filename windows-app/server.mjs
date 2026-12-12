import http from 'node:http';
import { spawn, execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT || 4173);
let active = null;
function locate(command) {
  try {
    const result = execFileSync('where.exe', [command], { encoding: 'utf8', timeout: 1500 }).split(/\r?\n/).find(Boolean);
    return result || null;
  } catch { return null; }
}
const codex = locate('codex');
const ffmpeg = locate('ffmpeg');
const types = { '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.json':'application/json; charset=utf-8', '.md':'text/markdown; charset=utf-8' };
function send(res, status, data, type='application/json; charset=utf-8') { res.writeHead(status, { 'content-type':type, 'cache-control':'no-store' }); res.end(data); }
function body(req) { return new Promise((resolve,reject)=>{ let data=''; req.on('data',chunk=>{ data+=chunk; if(data.length>30000) req.destroy(); }); req.on('end',()=>resolve(data)); req.on('error',reject); }); }
const server = http.createServer(async (req,res)=>{
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  if (url.pathname.startsWith('/api/')) {
    if (req.method==='GET' && url.pathname==='/api/health') return send(res,200,JSON.stringify({ app:'ready', codex:!!codex, codexPath:codex, ffmpeg:!!ffmpeg, ffmpegPath:ffmpeg, aiMode:'text-only', active:!!active }));
    if (url.pathname==='/api/stop' && req.method==='POST') { if(active) active.kill(); return send(res,200,JSON.stringify({stopped:!!active})); }
    if (url.pathname==='/api/agent' && req.method==='POST') {
      if (!codex) return send(res,503,JSON.stringify({error:'Codex CLI was not found. You can copy the task text and use your existing AI app manually.'}));
      if (active) return send(res,409,JSON.stringify({error:'An AI task is already running.'}));
      let input; try { input=JSON.parse(await body(req)); } catch { return send(res,400,JSON.stringify({error:'Invalid request.'})); }
      const prompt=String(input.prompt||'').trim();
      const role=String(input.role||'Director Dog').slice(0,80);
      if (!prompt || prompt.length>5000) return send(res,400,JSON.stringify({error:'Enter a task of up to 5,000 characters.'}));
      const result=await new Promise(resolve=>{
        const child=spawn(codex,['exec','--ephemeral','--json','--sandbox','read-only','--skip-git-repo-check',`You are helping as ${role} in a video-editing office. Work only with the written task below. You cannot access or inspect the user's video files, and must not claim to have analyzed them. Return concise role-appropriate planning, clip ideas, or questions. Do not request credentials or API keys. User task:\n${prompt}`],{cwd:root,windowsHide:true,shell:false});
        active=child; let stdout='',stderr=''; child.stdout.on('data',d=>stdout+=d.toString()); child.stderr.on('data',d=>stderr+=d.toString());
        child.on('close',code=>{ active=null; let answer=''; for(const line of stdout.split(/\r?\n/)){ try { const event=JSON.parse(line); if(event.type==='item.completed' && event.item?.type==='agent_message') answer=event.item.text; } catch {} }
          resolve({code,answer:answer||stdout.trim(),error:code===0?'':(stderr.trim()||'Codex CLI did not complete successfully.')}); });
        child.on('error',error=>{ active=null; resolve({code:1,answer:'',error:error.message}); });
      });
      return send(res,result.code===0?200:502,JSON.stringify(result));
    }
    return send(res,404,JSON.stringify({error:'Not found.'}));
  }
  let requested=url.pathname==='/'?'/index.html':decodeURIComponent(url.pathname);
  const file=path.resolve(root,'.'+requested);
  if (!file.startsWith(root+path.sep) && file!==root) return send(res,403,'Forbidden','text/plain');
  try { const data=await readFile(file); send(res,200,data,types[path.extname(file)]||'application/octet-stream'); }
  catch { send(res,404,'Not found','text/plain; charset=utf-8'); }
});
server.listen(port,'127.0.0.1',()=>console.log(`AI Video Editing Office ready at http://127.0.0.1:${port}`));
