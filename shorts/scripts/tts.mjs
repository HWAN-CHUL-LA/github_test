#!/usr/bin/env node
// 2단계: 내레이션 합성 + 자막 타임라인 → <episode>/build/{timeline.json, narration.wav?}
// 사용: node scripts/tts.mjs <episode_dir> [--tts auto|edge|espeak|none]
//  edge   : Microsoft Edge 신경망 음성 (pip install edge-tts, speech.platform.bing.com 접속 필요)
//  espeak : 오프라인 기계음 (품질 낮음, 타이밍 확인용)
//  none   : 음성 없이 글자 수로 자막 길이 추정 (자막+BGM 포맷)
//  auto   : edge 시도 → 실패 시 none
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const dir = path.resolve(process.argv[2] || '.');
const mode = (i => i > 0 ? process.argv[i + 1] : 'auto')(process.argv.indexOf('--tts'));
const sb = JSON.parse(fs.readFileSync(path.join(dir, 'storyboard.json'), 'utf8'));
const out = path.join(dir, 'build'); fs.mkdirSync(out, { recursive: true });
const run = (cmd, args) => execFileSync(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'], timeout: 60000 });
const dur = f => Number(run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString());
const plain = s => s.replace(/\*/g, '');
const weight = s => plain(s).replace(/\s/g, '').length + 2;       // 자막 한 덩이의 읽기 가중치
const proxy = (p => p ? ['--proxy', p] : [])(process.env.HTTPS_PROXY || process.env.https_proxy);   // aiohttp는 프록시 환경변수를 자동으로 안 씀
const GAP = 0.22;                                                 // 장면 사이 숨 고르기

const engines = {
  edge(text, f) {
    run('python3', ['-m', 'edge_tts', '--voice', sb.voice || 'ko-KR-SunHiNeural', `--rate=${sb.rate || '+15%'}`, ...proxy, '--text', text, '--write-media', f + '.mp3']);
    run('ffmpeg', ['-y', '-v', 'error', '-i', f + '.mp3', '-af', 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse', '-ar', '44100', '-ac', '1', f]);
    fs.rmSync(f + '.mp3');
  },
  espeak(text, f) {
    run('espeak-ng', ['-v', 'ko', '-s', '165', '-w', f + '.raw.wav', text]);
    run('ffmpeg', ['-y', '-v', 'error', '-i', f + '.raw.wav', '-ar', '44100', '-ac', '1', f]);
    fs.rmSync(f + '.raw.wav');
  },
};

let engine = mode === 'auto' ? 'edge' : mode;
const wavs = [], scenes = [];
let t = 0.15;
for (const [i, sc] of sb.scenes.entries()) {
  let d;
  if (engine !== 'none') {
    const f = path.join(out, `vo-${String(i).padStart(2, '0')}.wav`);
    try { engines[engine](sc.narration, f); d = dur(f); wavs.push({ f, at: t }); }
    catch (e) {
      if (mode !== 'auto') throw e;
      console.warn(`[tts] edge 사용 불가 (${String(e.stderr || e.message).trim().split('\n').pop().slice(0, 120)}) → 음성 없이 진행`);
      engine = 'none';
    }
  }
  if (engine === 'none') d = sc.captions.reduce((a, c) => a + Math.max(0.75, weight(c) * 0.12), 0);
  const total = sc.captions.reduce((a, c) => a + weight(c), 0);
  let ct = t;
  const captions = sc.captions.map(c => { const cd = d * weight(c) / total; const r = { text: c, start: +ct.toFixed(3), end: +(ct + cd).toFixed(3) }; ct += cd; return r; });
  scenes.push({ visual: sc.visual, params: sc.params || {}, start: +t.toFixed(3), end: +(t + d + GAP).toFixed(3), captions });
  t += d + GAP;
}
const duration = +(t + 0.6).toFixed(3);
scenes.at(-1).end = duration;

const narration = path.join(out, 'narration.wav');
fs.rmSync(narration, { force: true });
if (wavs.length) {
  const args = ['-y', '-v', 'error'];
  wavs.forEach(w => args.push('-i', w.f));
  const fc = wavs.map((w, i) => `[${i}]adelay=${Math.round(w.at * 1000)}:all=1[a${i}]`).join(';') + ';' + wavs.map((_, i) => `[a${i}]`).join('') + `amix=inputs=${wavs.length}:normalize=0,apad=whole_dur=${duration}[o]`;
  run('ffmpeg', [...args, '-filter_complex', fc, '-map', '[o]', '-t', String(duration), narration]);
  wavs.forEach(w => fs.rmSync(w.f));
}
fs.writeFileSync(path.join(out, 'timeline.json'), JSON.stringify({ engine, duration, title: sb.title, badge: sb.badge, credit: sb.credit, scenes }, null, 2));
console.log(`[tts] engine=${engine} duration=${duration}s scenes=${scenes.length}`);
