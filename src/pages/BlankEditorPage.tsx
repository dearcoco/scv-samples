// blank editor — scv-base-editor 를 빈 문서로 띄우는 가장 작은 예제.
//
// scv-base-editor 는 캔버스만 있는 헤드리스 에디터다. 툴바 · 패널은 호스트(이 페이지)가 만든다.
// 여기서는 띄우기까지만 한다:
//   1. 파트너 키로 세션 토큰을 받는다           (api.ts)
//   2. SDK 를 불러온다                          (sdk/loadSdk.ts)
//   3. createEmbed 로 iframe 을 만든다
//   4. onLoaded 뒤에 명령을 보낼 수 있다 — 예로 state.get 을 불러 문서 크기를 보여 준다
import { useEffect, useRef, useState } from 'react';
import { requestToken } from '../api.js';
import { EDITOR_ORIGIN, EDITOR_URL, loadSdk, type EmbedClient, type ScvBaseEditorState } from '../sdk/loadSdk.js';

type Embed = EmbedClient<'scv-base-editor'>;

const ENV_PUBLIC_KEY = (import.meta.env.VITE_SCV_PARTNER_PUBLIC_KEY as string | undefined) ?? '';
const ENV_SECRET_KEY = (import.meta.env.VITE_SCV_PARTNER_SECRET_KEY as string | undefined) ?? '';

function describe(state: ScvBaseEditorState): string {
    const { pageWidth, pageHeight } = state.document.size;
    return `문서 ${pageWidth} × ${pageHeight} mm, 스프레드 ${state.spread.count}개`;
}

export function BlankEditorPage() {
    const [publicKey, setPublicKey] = useState(ENV_PUBLIC_KEY);
    const [secretKey, setSecretKey] = useState(ENV_SECRET_KEY);
    const [status, setStatus] = useState('idle');
    const [info, setInfo] = useState('');
    const embedRef = useRef<Embed | null>(null);
    const mountRef = useRef<HTMLDivElement | null>(null);

    // 페이지를 떠날 때 iframe 과 메시지 리스너를 정리한다.
    useEffect(() => () => embedRef.current?.destroy(), []);

    async function onConnect(): Promise<void> {
        setInfo('');
        try {
            setStatus('requesting token…');
            const { token } = await requestToken({ publicKey, secretKey });

            setStatus('loading sdk…');
            const sdk = await loadSdk();

            embedRef.current?.destroy();
            if (!mountRef.current) return;
            const embed: Embed = sdk.createEmbed({
                iframeUrl: EDITOR_URL,
                iframeOrigin: EDITOR_ORIGIN,
                // params 를 비우면 빈 문서로 뜬다. 템플릿이나 프로젝트로 열려면 templateId · projectId 를 준다.
                session: { jwt: token, user: { id: publicKey }, editor: { presetId: 'scv-base-editor', params: {} } },
                container: mountRef.current,
                onLoaded: () => {
                    setStatus('loaded');
                    // 로드가 끝나면 명령을 보낼 수 있다.
                    embed.command('state.get').then(
                        (state) => setInfo(describe(state)),
                        (e: unknown) => setInfo(`state.get 실패: ${String(e)}`),
                    );
                },
                onError: (e) => setStatus(`error: ${e.code} ${e.message}`),
            });
            embedRef.current = embed;
            setStatus('embedded (waiting for loaded)');
        } catch (e) {
            setStatus(`error: ${e instanceof Error ? e.message : String(e)}`);
        }
    }

    return (
        <div>
            <a href="#/">← 목록</a>
            <h1>blank editor</h1>
            <p className="mb-2 text-sm text-slate-600">scv-base-editor 를 빈 문서로 띄운다. 에디터 호스트: {EDITOR_ORIGIN}</p>
            <div className="mb-2">
                <input value={publicKey} onChange={(e) => setPublicKey(e.target.value)} placeholder="public key" size={28} />
                <input value={secretKey} onChange={(e) => setSecretKey(e.target.value)} placeholder="secret key" size={28} type="password" />
                <button onClick={() => void onConnect()} disabled={!publicKey || !secretKey}>Connect &amp; Embed</button>
                <span className="ml-2 text-xs text-slate-500" data-testid="status">{status}</span>
            </div>
            <p className="mb-2 text-sm" data-testid="info">{info}</p>
            {/* SDK 가 이 안에 iframe 을 만든다. 크기는 호스트가 정한다. */}
            <div ref={mountRef} className="h-[70vh] w-full border border-slate-300 [&>iframe]:h-full [&>iframe]:w-full" />
        </div>
    );
}
