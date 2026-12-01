// 임베딩 SDK 를 에디터 호스트에서 <script> 로 불러온다 — `<에디터 호스트>/js/scv4-sdk.js`, 전역 `Scv4Embed`.
//  - SDK 파일을 이 저장소에 두지 않는다. SDK 와 에디터는 같은 배포에서 나가므로, 그때그때 받아야 버전이 맞는다.
//  - 타입은 같은 호스트의 `/js/scv4-sdk.d.ts` 를 받아 둔 사본(./scv4-sdk.d.ts)에서 온다.
import type * as Sdk from './scv4-sdk.js';

/** SDK 모듈 전체 (`window.Scv4Embed`). */
export type Scv4Sdk = typeof Sdk;
// 페이지들이 쓰는 SDK 타입은 이 모듈을 거쳐 가져온다.
export type {
    EmbedClient,
    ScvBaseEditorActionCommand,
    ScvBaseEditorAsset,
    ScvBaseEditorBackgroundState,
    ScvBaseEditorErrorCode,
    ScvBaseEditorFieldKind,
    ScvBaseEditorFont,
    ScvBaseEditorHotkey,
    ScvBaseEditorParams,
    ScvBaseEditorPdfPage,
    ScvBaseEditorState,
    ScvBaseEditorTemplateAsset,
    ScvBaseEditorThumbnail,
} from './scv4-sdk.js';

/** 에디터 호스트의 출처 — SDK · 에디터 · 토큰 발급이 모두 여기서 나온다. */
export const EDITOR_ORIGIN = new URL(
    (import.meta.env.VITE_SCV_EDITOR_ORIGIN as string | undefined) ?? 'http://127.0.0.1:5174',
).origin;
/** iframe 으로 띄울 에디터 주소. */
export const EDITOR_URL = `${EDITOR_ORIGIN}/embed`;
export const SDK_URL = `${EDITOR_ORIGIN}/js/scv4-sdk.js`;

let pending: Promise<Scv4Sdk> | undefined;

function readGlobal(): Scv4Sdk | undefined {
    return (window as unknown as { Scv4Embed?: Scv4Sdk }).Scv4Embed;
}

/** SDK 스크립트를 한 번만 불러온다. 실패하면 다음 호출에서 다시 시도한다. */
export function loadSdk(): Promise<Scv4Sdk> {
    const ready = readGlobal();
    if (ready) return Promise.resolve(ready);
    pending ??= new Promise<Scv4Sdk>((resolve, reject) => {
        const script = document.createElement('script');
        script.src = SDK_URL;
        script.async = true;
        const fail = (reason: string): void => {
            script.remove();
            pending = undefined;
            reject(new Error(`${reason}: ${SDK_URL}`));
        };
        script.onload = () => {
            const sdk = readGlobal();
            if (sdk) resolve(sdk);
            else fail('SDK script loaded but window.Scv4Embed is missing');
        };
        script.onerror = () => fail('failed to load SDK script');
        document.head.appendChild(script);
    });
    return pending;
}
