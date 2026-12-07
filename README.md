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


## 이미지 배경 제거 (검수용 에디터 1)

이미지 하나를 선택하고 우클릭하면 메뉴에 "이미지 배경 제거"가 있습니다. 에디터가 하는 일은 원본을 내주고(`selection.getImage`)
바꿔 주는 것(`selection.replaceImage`)뿐이고, 배경을 지우는 일은 페이지가 외부 API 로 합니다 (`remove-background.ts`).

`.env.local` 에 `VITE_NEXPRINT_API_URL` · `VITE_NEXPRINT_API_KEY` 를 넣어야 버튼이 보입니다. 비워 두면 버튼이 없습니다.
브라우저에서 직접 부르므로 이 페이지의 출처(`http://127.0.0.1:5177`)가 API 쪽에 등록돼 있어야 합니다.
이 키도 브라우저에 그대로 실립니다 — 실제 서비스에서는 자기 서버가 API 를 부릅니다.

## 구성

| 파일 | 내용 |
| --- | --- |
| `src/sdk/loadSdk.ts` | SDK 를 에디터 호스트에서 `<script>` 로 불러온다 (전역 `Scv4Embed`) |
| `src/sdk/scv4-sdk.d.ts` | SDK 의 타입 선언 — 에디터 호스트의 `/js/scv4-sdk.d.ts` 사본 |
| `src/api.ts` | 파트너 키로 세션 토큰을 받는다 |
| `src/pages/` | 예제 페이지 |
| `src/pages/hl-editor-1/` | 검수용 에디터 1 — `AssetPanel.tsx`(자산 사이드바, 캔버스로 끌어다 놓기), `DataPanel.tsx`(데이터 필드), `remove-background.ts`(이미지 배경 제거) |
| `src/pages/pdf-transform/` | pdf transform 예제 — `check-line.ts`(점검 항목 → 에디터에 넘길 값), `EditorPanel.tsx`(에디터 둘레의 UI) |
| `src/main.tsx` | 예제 목록과 해시 라우팅 |

## 이 저장소는 생성물입니다

원본은 scv4 모노레포의 `apps/embed-samples` 입니다. 예제는 거기서 고치고, `pnpm samples:export` 로 이 저장소에 내보냅니다.
**이 저장소에서 직접 고친 것은 다음 내보내기 때 덮어써집니다.** 이 저장소가 따로 갖는 것은 락파일(`package-lock.json` · `bun.lock`)과 `CLAUDE.md` 뿐입니다.

`src/sdk/scv4-sdk.d.ts` 도 같이 내보내집니다. 손으로 고치지 않습니다.

런타임(`scv4-sdk.js`)은 이 저장소에 두지 않습니다. SDK 와 에디터는 같은 배포에서 나가므로, 페이지가 뜰 때 에디터 호스트에서 받아야 버전이 맞습니다.

```bash
# 대상 디렉토리가 없을 경우 기본값은 ../scv-samples
pnpm samples:export <대상 디렉토리>
```

## 주의 — secret key

이 예제들은 브라우저에서 secret key 로 토큰을 직접 받습니다. 로컬에서 돌려 보는 데모라서 그렇습니다.
실제 서비스에서는 secret key 를 브라우저에 두지 않습니다. 자기 서버가 `/api/auth.token` 을 부르고, 받은 토큰만 페이지에 내려줍니다.

키는 `.env.local` 에만 둡니다 (`.gitignore` 대상).
