# 해외 AI·로봇 근황 쇼츠 파이프라인

해외(미국·중국·유럽·일본) AI/로봇 소식을 모아 한국어 세로 쇼츠(1080×1920, 30fps)로 만드는 파이프라인.

```
collect.mjs ──▶ (주제 선정·팩트체크·대본) ──▶ tts.mjs ──▶ render.mjs ──▶ mp4
 후보 수집·점수      storyboard.json 작성       음성+자막 타이밍   프레임 렌더+BGM 믹스
```

## 빠른 시작

```bash
cd shorts
npm install && npx playwright install chromium   # 최초 1회 (ffmpeg 필요)
pip install edge-tts                             # 자연스러운 한국어 음성 (선택)

node scripts/collect.mjs --days 7 --top 30       # out/candidates-날짜.md
node scripts/build.mjs episodes/2026-12-27-figure-the-loop --tts auto
```

Claude Code에서는 `/make-short` 스킬이 수집 → 주제 선정 → 팩트체크 → 대본 → 렌더 → 프레임 검수를 한 번에 진행한다.

## 단계별 설명

| 단계 | 파일 | 하는 일 |
|---|---|---|
| 수집 | `scripts/collect.mjs`, `config/sources.json` | 공식 유튜브 채널 RSS(조회수 포함) + 해외 매체 RSS를 모아 `키워드 × 신선도 × 시간당 조회수`로 순위 매김 |
| 기획 | `episodes/<slug>/storyboard.json`, `sources.md` | 제목 훅, 장면별 내레이션·자막·시각 요소. 사실은 2개 이상 출처로 교차 확인해 `sources.md`에 기록 |
| 음성 | `scripts/tts.mjs` | 장면별 음성 합성, 자막 덩이를 글자 수 비율로 음성 길이에 맞춤 → `build/timeline.json` |
| 렌더 | `scripts/render.mjs`, `templates/short.html`, `scripts/bgm.mjs` | 템플릿을 시간 t의 함수로 프레임마다 그려 ffmpeg로 인코딩, 직접 합성한 BGM과 믹스 |

### storyboard.json

```jsonc
{
  "slug": "2026-12-27-figure-the-loop",
  "title": ["로봇 *400대*가", "*설거지*만 한다는데?"],   // 상단 고정 훅, *강조*
  "badge": "🇺🇸 미국 · Figure AI",
  "credit": "출처: …",
  "voice": "ko-KR-HyunsuMultilingualNeural", "rate": "+18%",
  "scenes": [{
    "visual": "grid",                   // grid | dish | loop | split | scale | caveat | outro | media
    "params": {},                       // 시각 요소별 옵션
    "media": "clips/a.mp4",             // (선택) 배경 영상/이미지. media_start(초)로 시작점 지정
    "narration": "읽을 문장 (숫자는 한글로)",
    "captions": ["화면 자막 *강조*", "두 번째 덩이"]
  }]
}
```

새 그래픽은 `templates/short.html`의 `V` 객체에 `이름(t, params, duration)` 함수를 추가하면 된다.

### 음성 엔진 (`--tts`)

- `edge` — Microsoft Edge 신경망 음성. `speech.platform.bing.com` 접속 필요.
- `none` — 음성 없이 자막+BGM 포맷. 자막 길이는 글자 수로 추정.
- `espeak` — 오프라인 기계음. 타이밍 확인용.
- `auto`(기본) — edge 시도 후 안 되면 none.

## 벤치마크 포맷 (테슬라FSD 채널류)

- 제목 훅: "~라는데?" 식의 궁금증 유발 한 문장, 핵심 단어만 노란색
- 한 영상 = 한 소식, 30~45초, 2~4어절 단위의 큰 자막이 빠르게 교체
- 구성: 훅(무슨 일?) → 핵심 사실 3~4개(숫자 위주) → 의미/한계 → 질문으로 마무리(댓글 유도)

## 영상 소스와 저작권

- 원본 클립을 쓸 때는 공식 채널·보도자료 등 사용 조건을 확인하고 `credit`에 출처를 표기한다.
- 클립이 없으면 설명용 모션 그래픽 장면만으로 구성하고 `credit`에 "설명용 그래픽"이라고 밝힌다.
- 폰트: Pretendard (SIL OFL). BGM: `bgm.mjs`가 직접 합성.
