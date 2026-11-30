# AI 콘텐츠 팀 (유튜브 · 인스타그램 · 틱톡)

10개의 Claude Code 에이전트가 아이디어 → 훅 → 대본 → 말투 → 편집 지시 → 플랫폼별 캡션 → 일정표까지 만들고,
**내가 승인할 때만** 다음 단계로 넘어갑니다. 대시보드: `content-team/index.html`

## 시작하기 (5분)
1. `knowledge/brand.md` — 채널 주제, 타깃, 게시 빈도 채우기
2. `knowledge/my-voice.md` — 잘 나온 내 대본/캡션 2~3개 붙여넣기
3. 이 폴더에서 `claude` 실행 → `/daily` 입력

## 명령어
| 명령 | 하는 일 |
|---|---|
| `/daily [주제]` | 아이디어 10개 → 골라서 → 훅·대본·말투·편집지시·3개 플랫폼 캡션 → 승인 대기 |
| `/clips` | 롱폼 자막 붙여넣기 → 숏폼 클립 구간 + 쇼츠/릴스/틱톡 캡션 |
| `/approve` | 승인 → `pipeline/approved/`로 이동 + 일정표 갱신 |
| `/weekly` | 성과 숫자/스크린샷 붙여넣기 → 분석, 잘 된 훅 기록, 다음 주 일정 |

## 폴더
- `.claude/agents/` — 에이전트 10개 (자유롭게 수정 가능)
- `knowledge/` — 브랜드, 말투, 잘 된 훅, 금지어 (팀 전체가 참고)
- `pipeline/` — ideas → scripts → clips → posts → approved
- `data/status.json` — 대시보드가 읽는 기록 (에이전트가 자동 업데이트)

## 자동화 확장 (선택)
- 영상 자르기·자막: OpusClip(AI Producer) 연결
- 예약 게시: 각 플랫폼 예약 기능 또는 Postiz 등 연결 (항상 승인 후)
- 매일 아침 자동 실행: Claude Code 예약 작업으로 `/daily` 등록

## 🔥 인기 쇼츠 자동 수집
- `scripts/trending_shorts.py` — 공식 YouTube Data API로 최근 48시간 한국 쇼츠를 모아 시간당 조회수, 채널 평균 대비 배수로 정렬 → `data/trends.json`
- 매일 아침 예약 작업이 실행해서 콘텐츠 스튜디오 "지금 터진 쇼츠"에 올림
- 필요: YouTube Data API 키 — 환경 설정의 Network secrets에 host `www.googleapis.com`, header `X-Goog-Api-Key`로 저장 (또는 환경변수 `YOUTUBE_API_KEY`)
- 인스타 릴스는 공식 API가 없어서 자동 수집 대상이 아님 → 저장한 파일을 스튜디오 1단계에 넣어 분석
