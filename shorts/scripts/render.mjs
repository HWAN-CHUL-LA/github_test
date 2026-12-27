#!/usr/bin/env node
// 3단계: timeline.json → 1080x1920 30fps mp4. 사용: node scripts/render.mjs <episode_dir> [--still 1.5,8,20]
import fs from 'node:fs';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.resolve(process.argv[2] || '.'), build = path.join(dir, 'build'), FPS = 30;
const stillArg = (i => i > 0 ? process.argv[i + 1].split(',').map(Number) : null)(process.argv.indexOf('--still'));
const tl = JSON.parse(fs.readFileSync(path.join(build, 'timeline.json'), 'utf8'));
const sb = JSON.parse(fs.readFileSync(path.join(dir, 'storyboard.json'), 'utf8'));

// 장면에 media(이미지/영상 파일, 에피소드 폴더 기준 상대경로)가 있으면 프레임으로 풀어 배경에 깐다
const mediaFrames = tl.scenes.map((sc, i) => {
  const m = sb.scenes[i].media; if (!m) return null;
  const src = path.resolve(dir, m);
  if (/\.(png|jpe?g|webp)$/i.test(src)) return () => pathToFileURL(src).href;
  const fdir = path.join(build, `frames-${i}`); fs.rmSync(fdir, { recursive: true, force: true }); fs.mkdirSync(fdir);
  execFileSync('ffmpeg', ['-v', 'error', '-ss', String(sb.scenes[i].media_start || 0), '-t', String(sc.end - sc.start + 0.2), '-i', src,
    '-vf', `fps=${FPS},scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920`, '-q:v', '3', path.join(fdir, '%05d.jpg')]);
  const n = fs.readdirSync(fdir).length;
  return lt => pathToFileURL(path.join(fdir, String(Math.min(n, Math.floor(lt * FPS) + 1)).padStart(5, '0') + '.jpg')).href;
});
const frameFor = t => { const i = Math.max(0, tl.scenes.findIndex(s => t < s.end)); return mediaFrames[i] ? mediaFrames[i](t - tl.scenes[i].start) : null; };

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
await page.goto(pathToFileURL(path.join(ROOT, 'templates/short.html')).href);
await page.evaluate(tl => window.init(tl), tl);
const shot = async t => { await page.evaluate(([t, f]) => window.renderAt(t, f), [t, frameFor(t)]); return page.screenshot({ type: 'jpeg', quality: 93 }); };

if (stillArg) {
  for (const t of stillArg) fs.writeFileSync(path.join(build, `still-${t}.jpg`), await shot(t));
  await browser.close(); console.log(`[render] stills → ${build}`); process.exit(0);
}

const total = Math.round(tl.duration * FPS), bgm = path.join(build, 'bgm.wav'), vo = path.join(build, 'narration.wav'), hasVo = fs.existsSync(vo);
execFileSync('node', [path.join(ROOT, 'scripts/bgm.mjs'), bgm, String(tl.duration)]);
const out = path.join(dir, `${sb.slug}.mp4`);
const audio = hasVo
  ? ['-i', vo, '-i', bgm, '-filter_complex', '[1:a]volume=0.16[m];[2:a]volume=1.6[v];[v][m]amix=inputs=2:normalize=0,alimiter=limit=0.95[a]', '-map', '0:v', '-map', '[a]']
  : ['-i', bgm, '-filter_complex', '[1:a]volume=0.55[a]', '-map', '0:v', '-map', '[a]'];
const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', ...audio,
  '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-t', String(tl.duration), '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
for (let f = 0; f < total; f++) {
  if (!ff.stdin.write(await shot(f / FPS))) await new Promise(r => ff.stdin.once('drain', r));
  if (f % 150 === 0) console.log(`[render] ${f}/${total}`);
}
ff.stdin.end(); await new Promise(r => ff.on('close', r)); await browser.close();
mediaFrames.forEach((m, i) => m && fs.rmSync(path.join(build, `frames-${i}`), { recursive: true, force: true }));
console.log(`[render] ${out} (${tl.duration}s, 음성: ${hasVo ? tl.engine : '없음'})`);
