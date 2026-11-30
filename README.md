# scv-samples

scv4-sdk 만으로 에디터를 자기 페이지에 띄우는 예제 모음입니다.

| 예제 | 주소 | 내용 |
| --- | --- | --- |
| blank editor | `#/blank` | scv-base-editor 를 빈 문서로 띄우는 가장 작은 예제 |

## 실행

Node 20 이상이 필요합니다.

```bash
npm install
cp .env.example .env.local   # 파트너 API 키를 넣는다
npm run dev                  # http://127.0.0.1:5177
```

에디터 호스트가 떠 있어야 합니다. 기본값은 `http://127.0.0.1:5174` 이고 `.env.local` 의 `VITE_SCV_EDITOR_ORIGIN` 으로 바꿉니다.
SDK(`/js/scv4-sdk.js`), 에디터(`/embed`), 토큰 발급(`/api/auth.token`)이 모두 그 호스트에서 나옵니다.

## 구성

| 파일 | 내용 |
| --- | --- |
| `src/sdk/loadSdk.ts` | SDK 를 에디터 호스트에서 `<script>` 로 불러온다 (전역 `Scv4Embed`) |
| `src/sdk/scv4-sdk.d.ts` | SDK 의 타입 선언 — 에디터 호스트의 `/js/scv4-sdk.d.ts` 사본 |
| `src/api.ts` | 파트너 키로 세션 토큰을 받는다 |
| `src/pages/` | 예제 페이지 |
| `src/main.tsx` | 예제 목록과 해시 라우팅 |

## SDK 타입 선언 갱신

`src/sdk/scv4-sdk.d.ts` 는 손으로 고치지 않습니다. SDK 가 바뀌면 scv4 저장소에서 다시 받습니다.

```bash
# scv4 저장소에서 — SDK 를 빌드하고 이 저장소의 src/sdk/ 에 복사한다
pnpm sdk:export                       # 대상 기본값: ../scv-samples
pnpm sdk:export <scv-samples 의 경로>  # 또는 SCV_SAMPLES_DIR
```

런타임(`scv4-sdk.js`)은 이 저장소에 두지 않습니다. SDK 와 에디터는 같은 배포에서 나가므로, 페이지가 뜰 때 에디터 호스트에서 받아야 버전이 맞습니다.

## 주의 — secret key

이 예제들은 브라우저에서 secret key 로 토큰을 직접 받습니다. 로컬에서 돌려 보는 데모라서 그렇습니다.
실제 서비스에서는 secret key 를 브라우저에 두지 않습니다. 자기 서버가 `/api/auth.token` 을 부르고, 받은 토큰만 페이지에 내려줍니다.

키는 `.env.local` 에만 둡니다 (`.gitignore` 대상).
