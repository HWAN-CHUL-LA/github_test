#!/usr/bin/env node
// 음성/타임라인 → 렌더를 한 번에. 사용: node scripts/build.mjs <episode_dir> [--tts auto|edge|espeak|none]
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), [ep, ...rest] = process.argv.slice(2);
if (!ep) { console.error('사용: node scripts/build.mjs <episode_dir> [--tts auto|edge|espeak|none]'); process.exit(1); }
for (const s of ['tts.mjs', 'render.mjs']) execFileSync('node', [path.join(here, s), ep, ...(s === 'tts.mjs' ? rest : [])], { stdio: 'inherit' });
