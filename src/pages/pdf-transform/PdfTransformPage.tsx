// pdf transform — "PDF 점검 결과 → 사이즈 에러 → 에디터로 수정하기" 흐름의 예제.
//
// 고객이 올린 PDF 가 주문한 크기와 맞지 않을 때, 원본 PDF 의 쪽을 주문 크기의 문서에 앉혀 직접 맞추게 한다.
//   1. CheckLine id 로 점검 항목을 받아, 점검 결과(PdfCheckResult)와 주문 내용(PrintOrderInfo)을 만든다   (check-line.ts)
//   2. 점검 결과를 보여 준다 — 상세보고서와 쪽 미리보기
//   3. "에디터로 수정하기" — scv-base-editor 를 주문 크기의 빈 문서로 띄운다                              (params.newDocument)
//   4. 로드가 끝나면 쪽 i 를 스프레드 i 에 앉힌다                                                        (명령 pdfPage.place)
//   5. "저장" — 프로젝트를 만들고(project.save) 이어서 PDF 를 만든다(pdf.download)
//
// scv-base-editor 는 캔버스만 있는 헤드리스 에디터다. 쪽 목록 · 스프레드 목록 · 버튼은 이 페이지가 그린다 (EditorPanel.tsx).
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { requestToken } from '../../api.js';
import {
    EDITOR_ORIGIN, EDITOR_URL, loadSdk,
    type EmbedClient, type ScvBaseEditorPdfPage, type ScvBaseEditorThumbnail,
} from '../../sdk/loadSdk.js';
import { fetchCheckLine, fetchReport, sortedPages, toNewDocument, toPdfPages, toPrintOrderInfo, type ThumbMode } from './check-line.js';
import { DocumentPreviewPanel } from './DocumentPreviewPanel.js';
import { EditorPanel, type EditorBusy } from './EditorPanel.js';
import { PdfCheckResultPanel } from './PdfCheckResultPanel.js';
import type { PdfCheckResult, PrintOrderInfo, TemplarStatus } from './types.js';

type Embed = EmbedClient<'scv-base-editor'>;

/**
 * idle: id 입력 대기. loading/load-error/loaded: 점검 결과 화면.
 * embedding: 토큰 요청 + createEmbed 진행 중(로드 대기). editor: 편집 가능(취소로 복귀).
 */
type Phase = 'idle' | 'loading' | 'load-error' | 'loaded' | 'embedding' | 'editor';

/** 받아 온 것 — 점검 항목 하나에서 나온다. */
interface Loaded {
    report: PdfCheckResult;
    order: PrintOrderInfo;
    lastError: TemplarStatus;
}

// 이 페이지는 키 입력란이 없다 — .env.local 에서 읽는다 (.env.example 참고).
// 실제 파트너는 secret key 를 브라우저에 두지 않고 자기 서버에서 토큰을 받아 내려 준다.
const PUBLIC_KEY = import.meta.env.VITE_SCV_PARTNER_PUBLIC_KEY as string | undefined;
const SECRET_KEY = import.meta.env.VITE_SCV_PARTNER_SECRET_KEY as string | undefined;
/** 저장할 때 프로젝트가 가리킬 템플릿 — 서버가 프로젝트에 템플릿을 요구한다. 문서의 내용과는 무관하다. */
const TEMPLATE_ID = import.meta.env.VITE_SCV_DEFAULT_TEMPLATE_ID as string | undefined;
/** 프로젝트의 주인이 될 고객 (파트너 사이트의 고객 식별자). */
const CUSTOMER_UID = import.meta.env.VITE_SCV_CUSTOMER_UID as string | undefined;
const DEFAULT_CHECK_LINE_ID = (import.meta.env.VITE_DEFAULT_TEMPLAR_ID as string | undefined) ?? '';

function errorText(e: unknown): string {
    // 명령의 실패(EmbedCommandError)는 code 로 분기한다 — 여기서는 보여 주기만 한다.
    if (e instanceof Error && typeof (e as { code?: unknown }).code === 'string') {
        const { code, reason } = e as Error & { code: string; reason?: string };
        return `${code}${reason ? `:${reason}` : ''} — ${e.message}`;
    }
    return e instanceof Error ? e.message : String(e);
}

/**
 * PDF 를 파일로 내려받는다: 받아서 Blob → object URL → 숨은 <a download> 클릭.
 * 다른 출처의 주소는 <a download> 만으로는 내려받아지지 않고 열린다 — 그래서 Blob 으로 받는다.
 * PDF 호스트가 CORS 를 열어 주지 않으면 false.
 */
async function downloadPdf(url: string, filename: string): Promise<boolean> {
    let blob: Blob;
    try {
        const res = await fetch(url);
        if (!res.ok) return false;
        blob = await res.blob();
    } catch {
        return false;
    }
    const objectUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = objectUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(objectUrl);
    return true;
}

export function PdfTransformPage() {
    const [checkLineId, setCheckLineId] = useState(DEFAULT_CHECK_LINE_ID);
    const [loaded, setLoaded] = useState<Loaded | null>(null);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [phase, setPhase] = useState<Phase>('idle');
    // 점검 결과 화면
    const [viewMode, setViewMode] = useState<ThumbMode>('after');
    const [currentPage, setCurrentPage] = useState(1);
    const [zoom, setZoom] = useState(1);
    // 에디터 화면
    const [status, setStatus] = useState('');
    const [editorError, setEditorError] = useState<string | null>(null);
    const [busy, setBusy] = useState<EditorBusy>(null);
    const [pdfUrl, setPdfUrl] = useState<string | null>(null);
    const [pages, setPages] = useState<ScvBaseEditorPdfPage[]>([]);
    const [thumbnails, setThumbnails] = useState<ScvBaseEditorThumbnail[]>([]);
    const [spread, setSpread] = useState({ current: 0, count: 0 });
    // 스프레드마다 앉힌 쪽 — 에디터는 알려 주지 않는다. 앉히고 · 더하고 · 지울 때 호스트가 맞춰 적는다.
    const [placed, setPlaced] = useState<(number | null)[]>([]);

    const embedRef = useRef<Embed | null>(null);
    const mountRef = useRef<HTMLDivElement | null>(null);
    const loadAbortRef = useRef<AbortController | null>(null);
    const spreadRef = useRef(spread);
    spreadRef.current = spread;

    // 페이지를 떠나면 iframe · 리스너 · 받던 요청을 정리한다.
    useEffect(() => () => {
        embedRef.current?.destroy();
        loadAbortRef.current?.abort();
    }, []);

    // 1. CheckLine → 점검 결과 + 주문 내용
    async function onLoad(e: FormEvent): Promise<void> {
        e.preventDefault();
        const id = checkLineId.trim();
        if (!id) return;
        loadAbortRef.current?.abort();
        const ac = new AbortController();
        loadAbortRef.current = ac;
        setPhase('loading');
        setLoadError(null);
        setLoaded(null);
        try {
            const checkLine = await fetchCheckLine(id, ac.signal);
            const report = await fetchReport(checkLine, ac.signal);
            if (ac.signal.aborted) return;
            setLoaded({ report, order: toPrintOrderInfo(checkLine), lastError: checkLine.status });
            setCurrentPage(sortedPages(report)[0]?.pageNumber ?? 1);
            setPhase('loaded');
        } catch (err) {
            if (ac.signal.aborted) return;
            setLoadError(errorText(err));
            setPhase('load-error');
        }
    }

    // 4. 로드가 끝난 뒤 — 쪽 i 를 스프레드 i 에 앉히고, 스프레드 목록을 채운다.
    async function initEditor(embed: Embed, pdfPages: readonly ScvBaseEditorPdfPage[]): Promise<void> {
        setBusy('place');
        try {
            const first = await embed.command('state.get');
            const count = Math.min(pdfPages.length, first.spread.count);
            const next: (number | null)[] = Array.from({ length: first.spread.count }, () => null);
            for (let i = 0; i < count; i++) {
                setStatus(`PDF 페이지를 앉히는 중… (${i + 1}/${count})`);
                try {
                    await embed.command('pdfPage.place', { spreadIndex: i, page: pdfPages[i]! });
                    next[i] = pdfPages[i]!.pageNumber;
                } catch (err) {
                    // 한 쪽이 실패해도 나머지는 계속 앉힌다.
                    setEditorError(`${pdfPages[i]!.pageNumber}쪽: ${errorText(err)}`);
                }
            }
            if (embedRef.current !== embed) return;
            setPlaced(next);
            // 로드가 끝나기 전의 상태 변화는 이벤트로 오지 않는다 — 한 번 받아서 채운다. 그 뒤는 이벤트로 따라간다.
            const state = await embed.command('state.get');
            if (embedRef.current !== embed) return;
            setThumbnails(state.thumbnails);
            setSpread(state.spread);
            setStatus('편집할 수 있습니다');
            setPhase('editor');
        } catch (err) {
            if (embedRef.current !== embed) return;
            setEditorError(errorText(err));
            setPhase('editor');
        } finally {
            if (embedRef.current === embed) setBusy(null);
        }
    }

    // 3. 임베딩 — 컨테이너(EditorPanel)가 렌더된 뒤에 실행된다.
    useEffect(() => {
        if (phase !== 'embedding' || !loaded) return;
        let cancelled = false;
        void (async () => {
            setEditorError(null);
            setStatus('토큰을 받는 중…');
            try {
                if (!PUBLIC_KEY || !SECRET_KEY) {
                    throw new Error('.env.local 에 VITE_SCV_PARTNER_PUBLIC_KEY / VITE_SCV_PARTNER_SECRET_KEY 가 없습니다');
                }
                const pdfPages = toPdfPages(loaded.report);
                const { token } = await requestToken({
                    publicKey: PUBLIC_KEY, secretKey: SECRET_KEY, ...(CUSTOMER_UID ? { customerUid: CUSTOMER_UID } : {}),
                });
                const sdk = await loadSdk();
                if (cancelled || !mountRef.current) return;
                embedRef.current?.destroy();
                setPages(pdfPages);
                // presetId 가 리터럴이라 params / command() / onEvent 가 scv-base-editor 의 것으로 검사된다.
                const embed: Embed = sdk.createEmbed({
                    iframeUrl: EDITOR_URL,
                    iframeOrigin: EDITOR_ORIGIN,
                    session: {
                        jwt: token,
                        user: { id: PUBLIC_KEY },
                        editor: {
                            presetId: 'scv-base-editor',
                            params: {
                                // 주문 크기 · 건수의 빈 문서. saveTemplateId 가 없으면 저장이 save-check-failed 로 실패한다.
                                newDocument: toNewDocument(loaded.order, TEMPLATE_ID),
                                config: {
                                    ...(CUSTOMER_UID ? { customerUid: CUSTOMER_UID } : {}),
                                    // 스프레드를 더하고 지울 수 있게 한다.
                                    canChangePage: true,
                                },
                            },
                        },
                    },
                    container: mountRef.current,
                    onLoaded: () => { void initEditor(embed, pdfPages); },
                    onEvent: (event) => {
                        if (embedRef.current !== embed) return;
                        if (event.name === 'thumbnails.changed') setThumbnails(event.data);
                        else if (event.name === 'spread.changed') setSpread(event.data);
                    },
                    onError: (err) => setEditorError(`${err.code} — ${err.message}`),
                });
                embedRef.current = embed;
                setStatus('에디터를 띄우는 중…');
            } catch (err) {
                if (cancelled) return;
                setLoadError(errorText(err));
                setPhase('loaded');
            }
        })();
        return () => { cancelled = true; };
        // initEditor 는 렌더마다 새 함수다 — 임베딩은 phase 가 바뀔 때 한 번만 한다.
    }, [phase, loaded]);

    function onEdit(): void {
        if (phase !== 'loaded' || !loaded) return;
        setLoadError(null);
        setPhase('embedding');
    }

    // 취소 = 호스트가 iframe 을 내리고 점검 결과 화면으로 돌아간다.
    function onCancel(): void {
        embedRef.current?.destroy();
        embedRef.current = null;
        setStatus('');
        setEditorError(null);
        setBusy(null);
        setPdfUrl(null);
        setThumbnails([]);
        setPlaced([]);
        setSpread({ current: 0, count: 0 });
        setPhase('loaded');
    }

    /** 명령 하나를 보내고 실패를 화면에 적는다. */
    async function run(action: (embed: Embed) => Promise<void>): Promise<void> {
        const embed = embedRef.current;
        if (!embed) return;
        setEditorError(null);
        try {
            await action(embed);
        } catch (err) {
            if (embedRef.current === embed) setEditorError(errorText(err));
        }
    }

    function onPlace(spreadIndex: number, pageNumber: number): void {
        const page = pages.find((p) => p.pageNumber === pageNumber);
        if (!page || busy !== null) return;
        setBusy('place');
        void run(async (embed) => {
            await embed.command('pdfPage.place', { spreadIndex, page });
            setPlaced((prev) => {
                const next = prev.slice();
                next[spreadIndex] = pageNumber;
                return next;
            });
        }).finally(() => setBusy(null));
    }

    function onAddSpread(): void {
        void run(async (embed) => {
            // 맨 뒤에 빈 스프레드가 생긴다.
            await embed.command('spread.add');
            setPlaced((prev) => [...prev, null]);
        });
    }

    function onRemoveSpread(): void {
        const index = spreadRef.current.current;
        void run(async (embed) => {
            // 지금 스프레드를 지운다.
            await embed.command('spread.remove');
            setPlaced((prev) => prev.filter((_v, i) => i !== index));
        });
    }

    // 5. 저장 — 프로젝트를 만들고(이미 만들었으면 고치고) 그 저장본으로 PDF 를 만든다.
    async function onSave(): Promise<void> {
        const embed = embedRef.current;
        if (!embed || !loaded) return;
        setEditorError(null);
        setPdfUrl(null);
        try {
            setBusy('save');
            setStatus('프로젝트를 저장하는 중…');
            const saved = await embed.command('project.save', { title: loaded.order.title });

            setBusy('pdf');
            setStatus(`프로젝트 ${saved.isNew ? '저장됨' : '갱신됨'} (${saved.projectId}) — PDF 를 만드는 중…`);
            // 에디터는 주소만 돌려준다. 받는 일은 호스트가 한다.
            const { pdfUrl: url } = await embed.command('pdf.download');
            const filename = `${saved.projectId}.pdf`;
            if (await downloadPdf(url, filename)) {
                setStatus(`저장 완료 — 프로젝트 ${saved.projectId}, ${filename} 다운로드됨`);
            } else {
                // 내려받지 못했으면 링크를 남긴다 — 사용자가 직접 연다.
                setPdfUrl(url);
                setStatus(`저장 완료 — 프로젝트 ${saved.projectId}, PDF 생성됨 (자동 다운로드 실패)`);
            }
        } catch (err) {
            setStatus('');
            setEditorError(errorText(err));
        } finally {
            setBusy(null);
        }
    }

    const inEditor = phase === 'embedding' || phase === 'editor';

    return (
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: 'calc(100vh - 32px)' }}>
            <p style={{ margin: '0 0 8px' }}><a href="#/">← 목록</a></p>
            <form onSubmit={(e) => void onLoad(e)} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <label htmlFor="check-line-id" style={{ fontSize: 14 }}>CheckLine id</label>
                <input
                    id="check-line-id"
                    value={checkLineId}
                    onChange={(e) => setCheckLineId(e.target.value)}
                    placeholder="예: 1234567"
                    size={14}
                    inputMode="numeric"
                    disabled={inEditor}
                />
                <button type="submit" disabled={inEditor || phase === 'loading' || !checkLineId.trim()}>불러오기</button>
                <span style={{ fontSize: 12, color: '#64748b' }}>에디터 호스트: {EDITOR_ORIGIN}</span>
            </form>
            <header style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px', background: '#f8fafc', borderTop: '3px solid #1e293b', borderBottom: '1px solid #cbd5e1', color: '#475569', fontSize: 20 }}>
                <svg aria-hidden width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h4l2 2h9A1.5 1.5 0 0 1 21 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5z" />
                </svg>
                <span>{loaded?.order.title ?? 'CheckLine id 를 넣고 불러오세요'}</span>
            </header>
            {phase === 'loading' && <p style={{ padding: 24, color: '#475569' }}>점검결과를 불러오는 중…</p>}
            {loadError && <p style={{ padding: '12px 24px', color: 'red', margin: 0 }} data-testid="load-error">{loadError}</p>}
            {loaded && (
                <div style={{ display: 'flex', flex: 1, minHeight: 720 }}>
                    <PdfCheckResultPanel
                        report={loaded.report}
                        order={loaded.order}
                        lastError={loaded.lastError}
                        canEdit={phase === 'loaded'}
                        onEdit={onEdit}
                    />
                    {inEditor ? (
                        <EditorPanel
                            mountRef={mountRef}
                            ready={phase === 'editor'}
                            busy={busy}
                            status={status}
                            pdfUrl={pdfUrl}
                            error={editorError}
                            pages={pages}
                            thumbnails={thumbnails}
                            placed={placed}
                            currentSpread={spread.current}
                            onSave={() => void onSave()}
                            onCancel={onCancel}
                            onSelectSpread={(index) => void run(async (embed) => { await embed.command('spread.setCurrent', { index }); })}
                            onPlace={onPlace}
                            onAddSpread={onAddSpread}
                            onRemoveSpread={onRemoveSpread}
                            onZoomIn={() => void run(async (embed) => { await embed.command('view.zoomIn'); })}
                            onZoomOut={() => void run(async (embed) => { await embed.command('view.zoomOut'); })}
                        />
                    ) : (
                        <DocumentPreviewPanel
                            report={loaded.report}
                            order={loaded.order}
                            loading={false}
                            error={null}
                            viewMode={viewMode}
                            onViewMode={setViewMode}
                            currentPage={currentPage}
                            onSelectPage={setCurrentPage}
                            zoom={zoom}
                            onZoom={setZoom}
                        />
                    )}
                </div>
            )}
        </div>
    );
}
