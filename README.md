# scv-samples

scv4-sdk 만으로 에디터를 자기 페이지에 띄우는 예제 모음입니다.

| 예제 | 주소 | 내용 |
| --- | --- | --- |
| blank editor | `#/blank` | scv-base-editor 를 빈 문서로 띄우는 가장 작은 예제 |
| pdf transform | `#/pdf-transform` | PDF 점검 결과를 받아, 원본 PDF 의 쪽을 주문 크기의 문서에 앉혀 고치고 저장 · PDF 생성까지 한다 |
| 검수용 에디터 1 | `#/hl-editor-1` | scv-base-editor 의 명령 · 이벤트를 거의 전부 눌러 볼 수 있는 화면. 툴바 · 자산 사이드바 · 속성 패널 · 스프레드 목록을 페이지가 그린다 |

## 실행

Node 20 이상이 필요합니다.

```bash
npm install
cp .env.example .env.local   # 파트너 API 키를 넣는다
npm run dev                  # http://127.0.0.1:5177
```

에디터 호스트가 떠 있어야 합니다. `.env.local` 의 `VITE_SCV_EDITOR_ORIGIN`.
SDK(`/js/scv4-sdk.js`), 에디터(`/embed`), 토큰 발급(`/api/auth.token`)이 모두 그 호스트에서 나옵니다.

## pdf transform 예제

고객이 올린 PDF 가 주문한 크기와 맞지 않을 때 에디터에서 직접 맞추게 하는 흐름입니다.

1. CheckLine id 를 넣고 불러옵니다. Templar(PDF 자동 점검)에서 점검 항목을 받아 점검 결과와 주문 내용을 만듭니다.
2. "에디터로 수정하기"를 누르면 scv-base-editor 가 주문 크기의 빈 문서로 뜨고, PDF 의 쪽이 스프레드에 차례로 앉습니다.
3. 왼쪽 목록의 쪽을 아래 스프레드 목록에 끌어다 놓으면 그 스프레드의 쪽이 바뀝니다. 크기 · 위치는 캔버스에서 맞춥니다.
4. "저장"을 누르면 프로젝트를 만들고 이어서 PDF 를 만들어 내려받습니다.

`.env.local` 에 값이 더 필요합니다.

| 값 | 내용 |
| --- | --- |
| `VITE_SCV_DEFAULT_TEMPLATE_ID` | 저장할 때 프로젝트가 가리킬 템플릿 id. 없으면 저장이 실패합니다 |
| `VITE_SCV_CUSTOMER_UID` | 프로젝트의 주인이 될 고객 |
| `VITE_DEFAULT_TEMPLAR_ID` | 입력란에 미리 채울 CheckLine id (선택) |

SDK 에서 쓰는 것은 시작값 `newDocument`(빈 문서의 크기 · 스프레드 수 · 건수 · 저장용 템플릿)와 명령
`pdfPage.place` · `spread.*` · `view.zoomIn` · `view.zoomOut` · `project.save` · `pdf.download`,
이벤트 `thumbnails.changed` · `spread.changed` 입니다.

쪽 썸네일을 `<img>` 로 보여 줄 때는 `crossOrigin="anonymous"` 를 붙입니다. 에디터가 같은 주소를 CORS 로 읽는데,
페이지가 먼저 CORS 없이 받으면 CDN 이 CORS 헤더 없는 응답을 캐시해 에디터 쪽 로딩이 실패합니다.

## 구성

| 파일 | 내용 |
| --- | --- |
| `src/sdk/loadSdk.ts` | SDK 를 에디터 호스트에서 `<script>` 로 불러온다 (전역 `Scv4Embed`) |
| `src/sdk/scv4-sdk.d.ts` | SDK 의 타입 선언 — 에디터 호스트의 `/js/scv4-sdk.d.ts` 사본 |
| `src/api.ts` | 파트너 키로 세션 토큰을 받는다 |
| `src/pages/` | 예제 페이지 |
| `src/pages/hl-editor-1/` | 검수용 에디터 1 — `AssetPanel.tsx`(자산 사이드바, 캔버스로 끌어다 놓기), `DataPanel.tsx`(데이터 필드) |
| `src/pages/pdf-transform/` | pdf transform 예제 — `check-line.ts`(점검 항목 → 에디터에 넘길 값), `EditorPanel.tsx`(에디터 둘레의 UI) |
| `src/main.tsx` | 예제 목록과 해시 라우팅 |

## 이 저장소는 생성물입니다

원본은 scv4 모노레포의 `apps/embed-samples` 입니다. 예제는 거기서 고치고, `pnpm samples:export` 로 이 저장소에 내보냅니다.
**이 저장소에서 직접 고친 것은 다음 내보내기 때 덮어써집니다.** 이 저장소가 따로 갖는 것은 락파일(`package-lock.json` · `bun.lock`)과 `CLAUDE.md` 뿐입니다.

`src/sdk/scv4-sdk.d.ts` 도 같이 내보내집니다. 손으로 고치지 않습니다.

런타임(`scv4-sdk.js`)은 이 저장소에 두지 않습니다. SDK 와 에디터는 같은 배포에서 나가므로, 페이지가 뜰 때 에디터 호스트에서 받아야 버전이 맞습니다.

## 주의 — secret key

이 예제들은 브라우저에서 secret key 로 토큰을 직접 받습니다. 로컬에서 돌려 보는 데모라서 그렇습니다.
실제 서비스에서는 secret key 를 브라우저에 두지 않습니다. 자기 서버가 `/api/auth.token` 을 부르고, 받은 토큰만 페이지에 내려줍니다.

키는 `.env.local` 에만 둡니다 (`.gitignore` 대상).
