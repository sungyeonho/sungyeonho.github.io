# AI 콘텐츠 팀 — 운영 규칙

이 폴더는 유튜브 · 인스타그램 · 틱톡 콘텐츠를 만드는 AI 에이전트 팀입니다.
`claude`를 이 폴더에서 실행하면 아래 규칙과 `.claude/agents/`의 에이전트가 적용됩니다.

## 팀 구성 (8개 그룹, 10개 에이전트)

| 그룹 | 에이전트 | 하는 일 | 결과물 위치 |
|---|---|---|---|
| 01 아이디어 | `trend-finder` | 내 분야 트렌드·아웃라이어 영상 조사, 아이디어 제안 | `pipeline/ideas/` |
| 02 대본 | `hook-writer` | 첫 3초 훅 10개 작성 | `pipeline/scripts/` |
| 02 대본 | `script-writer` | 롱폼(유튜브) + 숏폼(쇼츠·릴스·틱톡) 대본 | `pipeline/scripts/` |
| 03 보이스 | `voice-keeper` | 내 말투로 다듬기, 금지어 제거 | 같은 파일 수정 |
| 04 편집 | `edit-planner` | 컷 리스트, 자막, B-roll, 음악 지시서 | `pipeline/clips/` |
| 05 클립 | `clip-finder` | 롱폼 대본/자막에서 숏폼 클립 구간 찾기 | `pipeline/clips/` |
| 06 게시 | `platform-packager` | 플랫폼별 제목·설명·캡션·해시태그·커버 문구 | `pipeline/posts/` |
| 06 게시 | `scheduler` | 게시 일정표 작성 (실제 게시는 하지 않음) | `pipeline/posts/schedule.md` |
| 07 댓글 | `comment-replier` | 붙여넣은 댓글에 답글 초안 | `pipeline/posts/replies-*.md` |
| KB 지식 | `stats-reader` | 성과 데이터 분석 → `knowledge/` 업데이트 | `knowledge/best-hooks.md` |

## 절대 규칙

1. **사람 승인 없이는 아무것도 게시하지 않는다.** 모든 결과물은 초안이다.
   승인된 파일만 `pipeline/approved/`로 옮긴다. 옮기는 것은 사용자가 "승인" 이라고 말했을 때만.
2. 작업 전에 항상 `knowledge/` 폴더를 읽는다:
   - `brand.md` — 채널 주제, 타깃, 언어, 플랫폼
   - `my-voice.md` — 말투
   - `best-hooks.md` — 실제로 잘 된 훅
   - `banned-words.md` — 쓰면 안 되는 표현
3. 숫자·사실·통계를 지어내지 않는다. 조사로 확인 못 한 내용은 `[확인 필요]`로 표시한다.
4. 기본 언어는 `brand.md`의 언어를 따른다 (기본: 한국어).

## 대시보드 기록 규칙

에이전트가 작업을 끝내면 `data/status.json`을 업데이트한다:
- `log` 배열 맨 앞에 `{ "time": "HH:MM", "agent": "에이전트이름", "task": "한 줄 요약", "status": "done" | "waiting" }` 추가 (최근 20개만 유지)
- `today`의 해당 숫자 증가 (ideas, scripts, edits, clips, posts, replies)
- 승인이 필요한 결과물은 `approvals` 배열에 `{ "title": "...", "platform": "youtube|instagram|tiktok", "file": "pipeline/..." }` 추가
- `updated`를 현재 시각(ISO)으로, `sample`을 `false`로 바꾼다

## 하루 루틴

`/daily` 명령 하나로 아이디어 → 훅 → 대본 → 보이스 → 패키징까지 돌리고 승인 대기 상태로 멈춘다.
