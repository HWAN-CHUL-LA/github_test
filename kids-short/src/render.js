// node render.js <작업폴더> [still 초,초,...]  — 프레임을 4개 구간으로 나눠 병렬 렌더링
const {chromium}=require('playwright'),{spawn}=require('child_process'),fs=require('fs'),path=require('path');
const out=process.argv[2],FPS=30,DUR=64,N=4;fs.mkdirSync(out,{recursive:true});
async function open(){const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+path.join(__dirname,'index.html'));
 const n=await p.evaluate(async()=>{const s=[...new Set(LINES.map(l=>l[3]).join(''))].join('');return (await document.fonts.load('80px Jua',s)).length});if(!n)throw Error('font missing');return [b,p]}
const frame=async(p,t)=>Buffer.from((await p.evaluate(t=>{render(t);return cv.toDataURL('image/jpeg',.94)},t)).split(',')[1],'base64');
(async()=>{
 if(process.argv[3]==='still'){const [b,p]=await open();for(const t of process.argv[4].split(','))fs.writeFileSync(`${out}/s${t.padStart(5,'0')}.jpg`,await frame(p,+t));await b.close();return}
 const T=FPS*DUR;await Promise.all([...Array(N)].map(async(_,i)=>{const [b,p]=await open();const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate',FPS,'-c:v','mjpeg','-i','-','-c:v','libx264','-threads','1','-preset','veryfast','-crf','19','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',`${out}/p${i}.mp4`],{stdio:['pipe','inherit','inherit']});
  for(let f=T*i/N;f<T*(i+1)/N;f++)if(!ff.stdin.write(await frame(p,f/FPS)))await new Promise(r=>ff.stdin.once('drain',r));
  ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close()}));
 fs.writeFileSync(`${out}/list.txt`,[...Array(N)].map((_,i)=>`file 'p${i}.mp4'`).join('\n'));
})();
