# CLAUDE.md

## 이 저장소는 생성물이다

- 원본은 scv4 모노레포의 `apps/embed-samples` 다. 예제 · README · 설정은 거기서 고치고, scv4 에서 `pnpm samples:export` 로 내보낸다.
- 여기서 직접 고치지 않는다 — 다음 내보내기 때 덮어써진다.
- 이 저장소가 따로 갖는 파일은 `package-lock.json` · `bun.lock` · 이 `CLAUDE.md` 뿐이다.
- 내보낸 뒤의 커밋 메시지는 `sync: scv4@<해시>` 로 쓴다.

## Git 작업 방식

- 이 저장소는 `main` 브랜치에서만 작업한다. 기능 브랜치를 만들지 않고 `main`에 직접 커밋한다.
