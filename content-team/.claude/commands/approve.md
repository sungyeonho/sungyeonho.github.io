---
description: 승인 대기 중인 콘텐츠를 승인해 approved 폴더로 옮긴다
---
`data/status.json`의 `approvals` 목록을 보여준다.
$ARGUMENTS 로 지정한 항목(번호 또는 제목), 또는 사용자가 고른 항목만:
1. 해당 파일을 `pipeline/approved/`로 복사
2. `approvals`에서 제거, log에 `{agent: "you", task: "승인: ...", status: "done"}` 추가
그 다음 `scheduler`로 일정표를 갱신한다.
