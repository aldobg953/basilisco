import { chromium } from 'playwright';
import { spawn } from 'child_process';
const mode = process.argv[2]; // "frames t1 t2 ..." | "video out.mp4"
const b = await chromium.launch();
const p = await b.newPage({ viewport:{width:1920,height:1080}, deviceScaleFactor:1 });
p.on('pageerror', e=>console.error('PAGEERR', e.message));
await p.goto('file:///home/gzzz/dev/sinapsis-video/comp3/vision.html', {waitUntil:'networkidle'});
await p.evaluate(()=>window.listo);
await p.waitForTimeout(500);
if (mode==='frames') {
  for (const t of process.argv.slice(3)) { await p.evaluate(t=>renderAt(t), +t); await p.screenshot({path:`prev/f_${t}.png`}); }
} else {
  const out = process.argv[3]; const fps=30; const total = await p.evaluate(()=>window.TOTAL);
  const n = Math.ceil(total*fps);
  const ff = spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',String(fps),'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','medium','-crf','17','-pix_fmt','yuv420p','-r',String(fps),out],{stdio:['pipe','inherit','inherit']});
  for (let i=0;i<n;i++){ await p.evaluate(t=>renderAt(t), i/fps); const buf=await p.screenshot({type:'jpeg',quality:94}); if(!ff.stdin.write(buf)) await new Promise(r=>ff.stdin.once('drain',r)); if(i%300===0) console.log('frame',i,'/',n); }
  ff.stdin.end(); await new Promise(r=>ff.on('close',r)); console.log('done',out,total);
}
await b.close();
