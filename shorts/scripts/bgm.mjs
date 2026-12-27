#!/usr/bin/env node
// 저작권 걱정 없는 BGM을 직접 합성 (킥 + 서브베이스 + 플럭 아르페지오). 사용: node scripts/bgm.mjs out.wav <seconds>
import fs from 'node:fs';
const [, , out, secs = '40'] = process.argv, SR = 44100, N = Math.ceil(SR * Number(secs)), L = new Float32Array(N), BPM = 104, beat = 60 / BPM;
const hz = m => 440 * 2 ** ((m - 69) / 12), prog = [[45, 57, 60, 64, 67], [41, 57, 60, 65, 69], [48, 55, 60, 64, 67], [43, 55, 59, 62, 67]]; // Am F C G
for (let i = 0; i < N; i++) {
  const t = i / SR, bar = Math.floor(t / (beat * 4)) % 4, ch = prog[bar], tb = t % beat, t8 = t % (beat / 2), step = Math.floor(t / (beat / 2)) % 8;
  const kick = Math.sin(2 * Math.PI * (48 * tb + 60 * (1 - Math.exp(-tb * 30)) / 30)) * Math.exp(-tb * 9) * 0.8;
  const bass = Math.sin(2 * Math.PI * hz(ch[0] - 12) * t) * 0.32 * (1 - Math.exp(-tb * 14));          // 킥에 사이드체인
  const note = hz(ch[1 + [0, 2, 1, 3, 2, 1, 3, 2][step]] + 12), env = Math.exp(-t8 * 9);
  const pluck = (Math.sin(2 * Math.PI * note * t) + 0.4 * Math.sin(4 * Math.PI * note * t)) * env * 0.16;
  const pad = ch.slice(1, 4).reduce((a, m) => a + Math.sin(2 * Math.PI * hz(m) * t + Math.sin(t * 0.7)), 0) * 0.035;
  const hat = step % 2 ? (Math.random() * 2 - 1) * Math.exp(-t8 * 60) * 0.07 : 0;
  L[i] = (kick + bass + pluck + pad + hat) * Math.min(1, t / 0.3, (N / SR - t) / 1.2);
}
const buf = Buffer.alloc(44 + N * 2);
buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 2, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 2, 40);
for (let i = 0; i < N; i++) buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i] * 0.8)) * 32767), 44 + i * 2);
fs.writeFileSync(out, buf);
