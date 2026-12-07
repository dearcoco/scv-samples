// 검수용 에디터 1 — 헤드리스 에디터(scv-base-editor) 위에 호스트가 UI 를 얹어 만든 에디터.
// scv-base-editor 의 명령 · 이벤트를 거의 전부 눌러 볼 수 있는 화면이다. 예제라기보다 검수 도구에 가깝다 — 한 기능을
// 어떻게 쓰는지만 보려면 blank editor · pdf transform 예제가 더 읽기 쉽다.
// SDK(scv4-sdk.js)만 쓴다: iframe 은 캔버스만 보여 주고, 그 둘레의 UI 는 이 페이지가 command() 와 onEvent 로 그린다.
//   위 툴바      — 실행 취소 · 다시 실행, 줌, 정렬, 순서, 삭제 · 복제 (버튼의 활성 상태는 state.commands)
//   문서         — 프로젝트로 저장, 저장한 프로젝트 열기, PDF
//   왼쪽 사이드바 — 템플릿 · 사진 · 클립아트 · 로고 · 텍스트 · 배경 · 내 이미지 · 내 디자인 (AssetPanel.tsx), 데이터 (DataPanel.tsx)
//   가운데       — 캔버스(iframe)와 그 위에 호스트가 그리는 툴바, 아래 스프레드 목록
//   오른쪽       — 선택 속성(텍스트 · 색 · 칼선 · 후가공 · 프레임 편집 · 배경 모드)과 로그
// 같이 보여 주는 것:
//   실패 코드   — 명령이 실패하면 로그에 코드를 같이 적는다 (호스트는 문장이 아니라 code 로 분기한다).
//   키 맵       — "mod+s 를 호스트가 처리" 를 켜고 연결하면 키 맵을 직접 준다 (params.hotkeys). 끄면 에디터의 기본 맵이다.
//   캔버스 위 툴바 — iframe 은 캔버스 위에 아무것도 띄우지 않는다. 선택 옆 툴바(selection.bound)와
//                   프레임 편집 바(view.tool === 'frame', state.frameImage)를 이 페이지가 그린다.
import { useEffect, useReducer, useRef, useState } from 'react';
import {
    EDITOR_ORIGIN, EDITOR_URL, loadSdk,
    type EmbedClient, type ScvBaseEditorActionCommand, type ScvBaseEditorErrorCode, type ScvBaseEditorFont, type ScvBaseEditorHotkey,
    type ScvBaseEditorParams, type ScvBaseEditorState,
    type ScvBaseEditorTemplateAsset,
} from '../../sdk/loadSdk.js';
import { requestToken } from '../../api.js';
import { AssetPanel } from './AssetPanel.js';
import {
    REMOVE_BACKGROUND_AVAILABLE, REMOVE_BACKGROUND_STEP_LABEL, removeBackground, type RemoveBackgroundStep,
} from './remove-background.js';
import { DataPanel } from './DataPanel.js';

type SidebarTab = 'template' | 'photo' | 'clipart' | 'logo' | 'textPreset' | 'background' | 'myImage' | 'myDesign' | 'data';
const SIDEBAR_TABS: readonly { id: SidebarTab; label: string }[] = [
    { id: 'template', label: '템플릿' },
    { id: 'photo', label: '사진' },
    { id: 'clipart', label: '클립아트' },
    { id: 'logo', label: '로고' },
    { id: 'textPreset', label: '텍스트' },
    { id: 'background', label: '배경' },
    { id: 'myImage', label: '내 이미지' },
    { id: 'myDesign', label: '내 디자인' },
    { id: 'data', label: '데이터' },
];

const DIELINE_SHAPES = [
    { value: 'free', label: '윤곽' }, { value: 'roundRect', label: '둥근 사각' }, { value: 'rect', label: '사각' }, { value: 'ellipse', label: '타원' },
] as const;
const FRAME_BUTTONS: readonly ToolButton[] = [
    { command: 'frame.convert', label: '프레임으로' }, { command: 'frame.edit', label: '이미지 편집' },
    { command: 'frame.commit', label: '확정' }, { command: 'frame.rollback', label: '취소' }, { command: 'frame.remove', label: '이미지 빼기' },
];
/** 선택 옆 툴바 — 지금 실행할 수 있는 것만 보인다 (state.commands). */
const SELECTION_BAR: readonly ToolButton[] = [
    { command: 'group.group', label: '그룹' }, { command: 'group.ungroup', label: '그룹 해제' },
    { command: 'edit.duplicate', label: '복제' }, { command: 'edit.delete', label: '삭제' },
    { command: 'edit.lock', label: '잠금' }, { command: 'edit.unlock', label: '잠금 해제' },
    { command: 'frame.edit', label: '이미지 편집' },
];
const BG_BUTTONS: readonly ToolButton[] = [
    { command: 'bg.set', label: '선택 이미지를 배경으로' }, { command: 'bg.editModeOn', label: '배경 편집 켜기' },
    { command: 'bg.editModeOff', label: '배경 편집 끄기' },
];

type Embed = EmbedClient<'scv-base-editor'>;

/**
 * 호스트가 직접 주는 키 맵의 예 — 준 것만 걸린다 (에디터의 기본 맵을 대신한다).
 * mod+s 는 "알림" 이다: 캔버스에 포커스가 있을 때 누르면 iframe 이 브라우저의 "페이지 저장" 을 막고 canvas.hotkey 로 알린다.
 * 방향키는 기본(0.1mm)보다 크게 1mm, shift 와 함께면 5mm 로 바꿔 본다.
 */
const CUSTOM_HOTKEYS: ScvBaseEditorHotkey[] = [
    { combo: 'mod+s', notify: true },
    { combo: 'mod+z', command: 'edit.undo' },
    { combo: 'shift+mod+z', command: 'edit.redo' },
    { combo: 'del', command: 'edit.delete' },
    { combo: 'esc', command: 'tool.select' },
    { combo: 'left', command: 'selection.move', args: { dx: -1, dy: 0 } },
    { combo: 'right', command: 'selection.move', args: { dx: 1, dy: 0 } },
    { combo: 'up', command: 'selection.move', args: { dx: 0, dy: -1 } },
    { combo: 'down', command: 'selection.move', args: { dx: 0, dy: 1 } },
    { combo: 'shift+left', command: 'selection.move', args: { dx: -5, dy: 0 } },
    { combo: 'shift+right', command: 'selection.move', args: { dx: 5, dy: 0 } },
];

/** 실패한 명령의 설명 — SDK 의 EmbedCommandError 는 code(와 있으면 reason)를 싣는다. 분기는 code 로 한다. */
function describeError(e: unknown): string {
    if (e instanceof Error) {
        const { code, reason } = e as Error & { code?: ScvBaseEditorErrorCode | string; reason?: string };
        return code ? `[${code}${reason ? ` / ${reason}` : ''}] ${e.message}` : e.message;
    }
    return String(e);
}

// 파트너 키 — .env.local 에 있으면 입력란이 채워진다 (다른 예제와 같다).
const ENV_PUBLIC_KEY = (import.meta.env.VITE_SCV_PARTNER_PUBLIC_KEY as string | undefined) ?? '';
const ENV_SECRET_KEY = (import.meta.env.VITE_SCV_PARTNER_SECRET_KEY as string | undefined) ?? '';

/**
 * 상태 미러 — 호스트 몫이다. onLoaded 와 document.loaded 에서 state.get 으로 통째로 채우고,
 * 그 뒤로는 이벤트가 올 때마다 그 영역을 덮어쓴다 (이벤트는 변경분이 아니라 영역의 전체 스냅샷).
 */
type MirrorAction =
    | { type: 'reset'; state: ScvBaseEditorState | null }
    | { type: 'event'; event: { name: string; data?: unknown } };

function mirrorReducer(state: ScvBaseEditorState | null, action: MirrorAction): ScvBaseEditorState | null {
    if (action.type === 'reset') return action.state;
    if (!state) return state;
    const { name, data } = action.event;
    switch (name) {
        case 'document.changed': return { ...state, document: data as ScvBaseEditorState['document'] };
        case 'selection.changed': return { ...state, selection: data as ScvBaseEditorState['selection'] };
        case 'selection.boundChanged':
            return { ...state, selection: { ...state.selection, bound: (data as { bound: ScvBaseEditorState['selection']['bound'] }).bound } };
        case 'history.changed': return { ...state, history: data as ScvBaseEditorState['history'] };
        case 'view.changed': return { ...state, view: data as ScvBaseEditorState['view'] };
        case 'spread.changed': return { ...state, spread: data as ScvBaseEditorState['spread'] };
        case 'thumbnails.changed': return { ...state, thumbnails: data as ScvBaseEditorState['thumbnails'] };
        case 'commands.changed': return { ...state, commands: data as ScvBaseEditorState['commands'] };
        case 'background.changed': return { ...state, background: data as ScvBaseEditorState['background'] };
        case 'fields.changed': return { ...state, fields: data as ScvBaseEditorState['fields'] };
        case 'frameImage.changed': return { ...state, frameImage: data as ScvBaseEditorState['frameImage'] };
        default: return state;
    }
}

interface ToolButton { command: ScvBaseEditorActionCommand; label: string }
const TOOLBAR: readonly (readonly ToolButton[])[] = [
    [{ command: 'edit.undo', label: '실행 취소' }, { command: 'edit.redo', label: '다시 실행' }],
    [{ command: 'edit.duplicate', label: '복제' }, { command: 'edit.delete', label: '삭제' }],
    [{ command: 'edit.copy', label: '복사' }, { command: 'edit.paste', label: '붙여넣기' }],
    [
        { command: 'align.left', label: '왼쪽' }, { command: 'align.hcenter', label: '가운데' }, { command: 'align.right', label: '오른쪽' },
        { command: 'align.top', label: '위' }, { command: 'align.vcenter', label: '중간' }, { command: 'align.bottom', label: '아래' },
    ],
    [
        { command: 'order.bringToFront', label: '맨 앞' }, { command: 'order.bringForward', label: '앞으로' },
        { command: 'order.sendBackward', label: '뒤로' }, { command: 'order.sendToBack', label: '맨 뒤' },
    ],
];
const CONTEXT_MENU: readonly ToolButton[] = [
    { command: 'edit.duplicate', label: '복제' },
    { command: 'edit.delete', label: '삭제' },
    { command: 'order.bringToFront', label: '맨 앞으로' },
    { command: 'order.sendToBack', label: '맨 뒤로' },
];

const TEXT_ALIGN: readonly (ToolButton & { align: string })[] = [
    { command: 'text.alignLeft', label: '왼쪽', align: 'left' },
    { command: 'text.alignCenter', label: '가운데', align: 'center' },
    { command: 'text.alignRight', label: '오른쪽', align: 'right' },
    { command: 'text.alignJustify', label: '양쪽', align: 'justifyLeft' },
];

/** 숫자 입력 — 에디터 값이 바뀌면 따라가고, Enter 나 포커스를 잃을 때 한 번만 보낸다 (입력 중에는 보내지 않는다). */
function NumberField(props: { value: number; step?: number; onCommit: (value: number) => void; testId?: string }) {
    const [text, setText] = useState(String(props.value));
    useEffect(() => setText(String(props.value)), [props.value]);
    const commit = () => {
        const next = Number(text);
        if (Number.isFinite(next) && next !== props.value) props.onCommit(next);
        else setText(String(props.value));
    };
    return (
        <input
            type="number" step={props.step ?? 1} value={text} data-testid={props.testId}
            className="w-20 text-xs" style={{ padding: '2px 6px', marginRight: 0 }}
            onChange={(e) => setText(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => { if (e.key === 'Enter') commit(); }}
        />
    );
}

/**
 * 색 입력 — 브라우저 색상 피커는 끄는 동안 input 이벤트를 계속 낸다. 그때마다 명령을 보내면 실행 취소 단계가
 * 그만큼 쌓이므로, 피커를 닫을 때 한 번 오는 네이티브 change 에서만 보낸다 (React 의 onChange 는 input 이벤트다).
 */
function ColorField(props: { hex: string; onCommit: (hex: string) => void; testId?: string }) {
    const ref = useRef<HTMLInputElement | null>(null);
    const onCommitRef = useRef(props.onCommit);
    onCommitRef.current = props.onCommit;
    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const onChange = () => onCommitRef.current(el.value);
        el.addEventListener('change', onChange);
        return () => el.removeEventListener('change', onChange);
    }, []);
    useEffect(() => { if (ref.current) ref.current.value = props.hex; }, [props.hex]);
    return <input ref={ref} type="color" defaultValue={props.hex} data-testid={props.testId} style={{ padding: 0, width: 36, height: 24, marginRight: 0 }} />;
}

const btn = 'px-2 py-1 text-xs rounded border border-slate-300 bg-white text-slate-800 font-normal hover:bg-slate-100 '
    + 'disabled:opacity-40 disabled:hover:bg-white';

export function HlEditor1Page() {
    const [publicKey, setPublicKey] = useState(ENV_PUBLIC_KEY);
    const [secretKey, setSecretKey] = useState(ENV_SECRET_KEY);
    const [templateId, setTemplateId] = useState('');
    const [projectId, setProjectId] = useState('');
    const [status, setStatus] = useState('idle');
    const [customKeys, setCustomKeys] = useState(false);
    /** 실패 메시지의 언어 — 비우면 보내지 않는다 (파트너의 기본 언어). */
    const [lang, setLang] = useState('');
    const [log, setLog] = useState<string[]>([]);
    const [state, dispatch] = useReducer(mirrorReducer, null);
    const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null);
    /** 배경 제거가 도는 동안의 단계 — null 이 아니면 캔버스를 가린다. */
    const [bgStep, setBgStep] = useState<RemoveBackgroundStep | null>(null);
    /** 내 이미지 목록을 다시 받게 하는 번호 — 배경 제거가 새 이미지를 올린 뒤 올린다. */
    const [myImageVersion, setMyImageVersion] = useState(0);
    const [focusInIframe, setFocusInIframe] = useState(false);
    const [fonts, setFonts] = useState<ScvBaseEditorFont[]>([]);
    // 템플릿 사이드바 — 목록은 에디터에 물어서 받는다 (호스트는 /api 를 부르지 않는다).
    const [templates, setTemplates] = useState<{ items: ScvBaseEditorTemplateAsset[]; page: number; hasNext: boolean }>(
        { items: [], page: 0, hasNext: false });
    const [templateQuery, setTemplateQuery] = useState('');
    const [sameProduct, setSameProduct] = useState(false);
    const [templatesBusy, setTemplatesBusy] = useState(false);
    const [confirmApplyId, setConfirmApplyId] = useState<string | null>(null);
    const [tab, setTab] = useState<SidebarTab>('template');
    const [title, setTitle] = useState('검수용 에디터 1 테스트');
    // 이벤트 콜백은 연결할 때 만들어진다 — 지금 제목을 읽으려면 ref 가 필요하다.
    const titleRef = useRef(title);
    titleRef.current = title;
    const [pdfUrl, setPdfUrl] = useState<string | null>(null);
    const embedRef = useRef<Embed | null>(null);
    const mountRef = useRef<HTMLDivElement | null>(null);

    const pushLog = (line: string) => setLog(prev => [line, ...prev].slice(0, 40));

    useEffect(() => () => embedRef.current?.destroy(), []);

    // 확인 항목 — 호스트 버튼으로 명령을 실행한 뒤 키보드 포커스가 iframe(캔버스)으로 넘어가는지.
    useEffect(() => {
        const timer = window.setInterval(() => {
            setFocusInIframe(document.activeElement === embedRef.current?.iframe);
        }, 300);
        return () => window.clearInterval(timer);
    }, []);

    async function refill(embed: Embed, why: string): Promise<void> {
        const next = await embed.command('state.get');
        dispatch({ type: 'reset', state: next });
        pushLog(`state.get (${why})`);
    }

    /** 템플릿 목록 한 쪽 — page 1 이면 새로, 아니면 뒤에 붙인다. */
    function loadTemplates(page: number, query = templateQuery, same = sameProduct): void {
        const embed = embedRef.current;
        if (!embed) return;
        setTemplatesBusy(true);
        embed.command('templateAsset.list', { query, page, sameProduct: same }).then(
            (res) => {
                setTemplates(prev => ({ items: page === 1 ? res.items : [...prev.items, ...res.items], page: res.page, hasNext: res.hasNext }));
                pushLog(`templateAsset.list p${res.page} (${res.items.length})`);
            },
            (e: unknown) => pushLog(`ERR templateAsset.list: ${describeError(e)}`),
        ).finally(() => setTemplatesBusy(false));
    }

    /** 템플릿 적용 — 문서가 통째로 바뀐다. 편집한 것이 있으면 먼저 묻는다 (확인은 호스트 몫). */
    function applyTemplate(tpl: ScvBaseEditorTemplateAsset): void {
        if ((state?.history.undoCount ?? 0) > 0 && confirmApplyId !== tpl.id) {
            setConfirmApplyId(tpl.id);
            return;
        }
        setConfirmApplyId(null);
        run(`templateAsset.apply ${tpl.name}`, e => e.command('templateAsset.apply', { id: tpl.id }));
    }

    async function onConnect(): Promise<void> {
        setStatus('requesting token…');
        dispatch({ type: 'reset', state: null });
        try {
            const { token } = await requestToken({ publicKey, secretKey });
            const sdk = await loadSdk();
            embedRef.current?.destroy();
            if (!mountRef.current) return;
            const params: ScvBaseEditorParams = {
                ...(projectId.trim() ? { projectId: projectId.trim() } : {}),
                ...(templateId.trim() ? { templateId: templateId.trim() } : {}),
                config: { canChangePage: true, canEditPage: true, ...(lang ? { lang } : {}) },
                // 생략하면 에디터의 기본 키 맵이다.
                ...(customKeys ? { hotkeys: CUSTOM_HOTKEYS } : {}),
            };
            const embed: Embed = sdk.createEmbed({
                iframeUrl: EDITOR_URL,
                iframeOrigin: EDITOR_ORIGIN,
                session: { jwt: token, user: { id: publicKey }, editor: { presetId: 'scv-base-editor', params } },
                container: mountRef.current,
                debug: true,
                // client:loaded 는 iframe 리로드 때도 다시 온다 — 초기화와 복구가 같은 경로다.
                onLoaded: () => {
                    setStatus('loaded');
                    void refill(embed, 'loaded').catch((e: unknown) => pushLog(`ERR state.get: ${String(e)}`));
                    // 폰트 목록은 에디터가 받아 둔 것을 한 번 가져온다 (아직 오는 중이면 에디터가 기다렸다 답한다).
                    embed.command('font.list').then(
                        (res) => { setFonts(res.fonts); pushLog(`font.list (${res.fonts.length})`); },
                        (e: unknown) => pushLog(`ERR font.list: ${String(e)}`),
                    );
                    loadTemplates(1);
                },
                onError: (e) => { setStatus(`error: ${e.code}`); pushLog(`client:error ${e.code} ${e.message}`); },
                onEvent: (e) => {
                    if (e.name === 'document.loaded') {
                        pushLog(`event document.loaded (pages ${e.data.pageCount})`);
                        // 문서가 통째로 바뀌었다 (첫 로드, 템플릿 적용) — 미러를 다시 채운다.
                        void refill(embed, 'document.loaded').catch((err: unknown) => pushLog(`ERR state.get: ${String(err)}`));
                        return;
                    }
                    if (e.name === 'canvas.contextMenu') {
                        setContextMenu(e.data);
                        return;
                    }
                    if (e.name === 'canvas.hotkey') {
                        // 키 맵에서 "알림" 으로 정한 조합 — 호스트가 자기 동작을 실행한다.
                        pushLog(`event canvas.hotkey ${e.data.combo}`);
                        if (e.data.combo === 'mod+s') {
                            embed.command('project.save', { title: titleRef.current, saveAs: false }).then(
                                (res) => { setProjectId(res.projectId); pushLog(`ok project.save (mod+s) → ${res.projectId}`); },
                                (err: unknown) => pushLog(`ERR project.save (mod+s): ${describeError(err)}`),
                            );
                        }
                        return;
                    }
                    dispatch({ type: 'event', event: e });
                    if (e.name !== 'selection.boundChanged') pushLog(`event ${e.name}`);
                },
            });
            embedRef.current = embed;
            // 검수용 — 브라우저 콘솔에서 버튼이 없는 명령도 보내 볼 수 있다: await hlEmbed.command('group.ungroup')
            (window as unknown as { hlEmbed?: Embed }).hlEmbed = embed;
            setStatus('embedded (waiting for client:loaded)');
        } catch (e) {
            setStatus(`error: ${String(e)}`);
        }
    }

    function run(label: string, fn: (embed: Embed) => Promise<unknown>): void {
        const embed = embedRef.current;
        if (!embed) return;
        setContextMenu(null);
        fn(embed).then(
            () => pushLog(`ok ${label}`),
            (e: unknown) => pushLog(`ERR ${label}: ${describeError(e)}`),
        );
    }

    /** 이미지 배경 제거 — 선택된 이미지를 배경이 지워진 것으로 바꾼다 (remove-background.ts). */
    function runRemoveBackground(): void {
        const embed = embedRef.current;
        if (!embed || bgStep !== null) return;
        setContextMenu(null);
        // 도는 동안 선택이 바뀌면 다른 도형이 바뀐다 — 캔버스를 가리고(아래 오버레이) 키 입력도 iframe 에서 뗀다.
        if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
        setBgStep('download');
        removeBackground(embed, setBgStep).then(
            (asset) => { setMyImageVersion(v => v + 1); pushLog(`ok 이미지 배경 제거 → ${asset.name || asset.id}`); },
            (e: unknown) => pushLog(`ERR 이미지 배경 제거: ${describeError(e)}`),
        ).finally(() => setBgStep(null));
    }

    /** 프로젝트로 저장 — 저장하면 문서의 projectId 가 정해지고 document.changed 로 온다. */
    function saveProject(saveAs: boolean): void {
        const embed = embedRef.current;
        if (!embed) return;
        embed.command('project.save', { title, saveAs }).then(
            (res) => { setProjectId(res.projectId); pushLog(`ok project.save → ${res.projectId}`); },
            (e: unknown) => pushLog(`ERR project.save: ${describeError(e)}`),
        );
    }

    /** PDF — URL 만 받는다. 창은 호스트가 연다 (iframe 이 열면 팝업으로 막힌다). */
    function downloadPdf(): void {
        const embed = embedRef.current;
        if (!embed) return;
        setPdfUrl(null);
        embed.command('pdf.download').then(
            (res) => { setPdfUrl(res.pdfUrl); pushLog('ok pdf.download'); },
            (e: unknown) => pushLog(`ERR pdf.download: ${describeError(e)}`),
        );
    }

    // 프레임 안 이미지의 배율·각도는 state.frameImage 로 온다 — 편집에 들어갈 때, 바꿀 때(캔버스의 휠 확대 포함), 나올 때.
    const frameEditing = state?.view.tool === 'frame';
    const frameImage = state?.frameImage ?? null;

    const can = (command: ScvBaseEditorActionCommand): boolean => state?.commands[command] === true;
    const action = (b: ToolButton) => (
        <button key={b.command} className={btn} disabled={!can(b.command)} onClick={() => run(b.command, e => e.command(b.command))}>
            {b.label}
        </button>
    );

    const bound = state?.selection.bound ?? null;
    const sel = state?.selection;

    return (
        <div className="flex flex-col gap-2" style={{ height: 'calc(100vh - 32px)' }}>
            <div className="flex flex-wrap items-center gap-1 text-sm">
                <a href="#/">← 목록</a>
                <strong className="mx-2">검수용 에디터 1</strong>
                <input value={publicKey} onChange={(e) => setPublicKey(e.target.value)} placeholder="partner public key" size={24} />
                <input value={secretKey} onChange={(e) => setSecretKey(e.target.value)} placeholder="partner secret key" type="password" size={24} />
                <input value={templateId} onChange={(e) => setTemplateId(e.target.value)} placeholder="templateId (비우면 빈 문서)" size={22} />
                <input value={projectId} onChange={(e) => setProjectId(e.target.value)} placeholder="projectId" size={18} />
                <label className="mr-2 text-xs" title="켜고 연결하면 호스트가 키 맵을 준다 — mod+s 는 호스트 저장, 방향키는 1mm / shift 5mm">
                    <input type="checkbox" checked={customKeys} onChange={(e) => setCustomKeys(e.target.checked)} className="mr-1" data-testid="hl-custom-keys" />
                    mod+s 를 호스트가 처리 (키 맵 지정)
                </label>
                <label className="mr-2 text-xs" title="실패한 명령의 message 가 이 언어로 온다 (config.lang). 코드 · 세부 사유는 언어와 무관하다">
                    언어
                    <select value={lang} onChange={(e) => setLang(e.target.value)} className="ml-1" data-testid="hl-lang">
                        <option value="">(생략)</option>
                        <option value="ko">ko</option>
                        <option value="ja">ja</option>
                        <option value="en">en</option>
                    </select>
                </label>
                <button onClick={() => void onConnect()}>Connect &amp; Embed</button>
                <span className="ml-2 text-xs text-slate-500" data-testid="hl-status">{status}</span>
            </div>

            {/* 문서 — 저장 · 열기 · PDF. 문서 상태(projectId · saving)는 state.document 에서 읽는다 */}
            <div className="flex flex-wrap items-center gap-1 text-xs" data-testid="hl-document">
                <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="제목" size={22} style={{ padding: '2px 6px' }} />
                <button className={btn} disabled={!state || state.document.saving} onClick={() => saveProject(false)}>
                    {state?.document.saving ? '저장 중…' : '저장'}
                </button>
                <button className={btn} disabled={!state || state.document.saving} onClick={() => saveProject(true)}>새 프로젝트로 저장</button>
                <button
                    className={btn} disabled={!state || projectId.trim() === ''}
                    onClick={() => run(`project.open ${projectId.trim()}`, e => e.command('project.open', { projectId: projectId.trim() }))}
                >프로젝트 열기 (위 projectId)</button>
                <button className={btn} disabled={!state?.document.projectId || state.document.pdfDownloading} onClick={downloadPdf}>
                    {state?.document.pdfDownloading ? 'PDF 만드는 중…' : 'PDF'}
                </button>
                {pdfUrl && <a href={pdfUrl} target="_blank" rel="noreferrer" data-testid="hl-pdf-link">PDF 열기</a>}
                <span className="text-slate-500" data-testid="hl-project">
                    프로젝트: {state?.document.projectId ?? '(저장 전)'}{state?.document.title ? ` · ${state.document.title}` : ''}
                </span>
            </div>

            {/* 호스트 툴바 — 활성 상태는 state.commands (에디터가 계산해 준 값) */}
            <div className="flex flex-wrap items-center gap-3 rounded border border-slate-200 bg-slate-50 px-2 py-1" data-testid="hl-toolbar">
                {TOOLBAR.map((group, i) => <div key={i} className="flex gap-1">{group.map(action)}</div>)}
                <div className="flex items-center gap-1">
                    {action({ command: 'view.zoomOut', label: '−' })}
                    <span className="w-12 text-center text-xs" data-testid="hl-zoom">{state ? `${state.view.zoom}%` : '—'}</span>
                    {action({ command: 'view.zoomIn', label: '+' })}
                    <button className={btn} disabled={!state} onClick={() => run('view.setZoom 100', e => e.command('view.setZoom', { percent: 100 }))}>100%</button>
                    <button className={btn} disabled={!state} onClick={() => run('view.setZoom fit', e => e.command('view.setZoom', { fit: 'window' }))}>맞춤</button>
                </div>
                <div className="flex items-center gap-1">
                    {action({ command: 'spread.prev', label: '◀' })}
                    <span className="text-xs">{state ? `${state.spread.current + 1} / ${state.spread.count}` : '—'}</span>
                    {action({ command: 'spread.next', label: '▶' })}
                </div>
                <button className={btn} disabled={!state} onClick={() => run('selection.clear', e => e.command('selection.clear'))}>선택 해제</button>
                <div className="flex gap-1">
                    <button className={btn} disabled={!state} onClick={() => run('shape.insertText', e => e.command('shape.insertText'))}>+ 텍스트</button>
                    <button
                        className={btn} disabled={!state}
                        onClick={() => run('shape.insertQrcode', e => e.command('shape.insertQrcode', { code: 'https://example.com' }))}
                    >+ QR</button>
                </div>
            </div>

            <div className="flex min-h-0 flex-1 gap-2">
                {/* 왼쪽 사이드바 — 자산 탭 */}
                <div className="flex w-64 shrink-0 flex-col border border-slate-200 text-xs" data-testid="hl-sidebar">
                    <div className="flex flex-wrap border-b border-slate-200 bg-slate-50">
                        {SIDEBAR_TABS.map(t => (
                            <div
                                key={t.id} role="tab" data-testid={`hl-tab-${t.id}`}
                                className={`cursor-pointer whitespace-nowrap px-2 py-1 ${tab === t.id ? 'border-b-2 border-indigo-500 font-semibold' : 'text-slate-500'}`}
                                onClick={() => setTab(t.id)}
                            >{t.label}</div>
                        ))}
                    </div>
                    {tab !== 'template' && tab !== 'data' && (
                        <AssetPanel
                            key={tab === 'myImage' ? `myImage-${myImageVersion}` : tab} kind={tab} getEmbed={() => embedRef.current} ready={state !== null}
                            frameSelected={sel?.count === 1 && sel.kind === 'frame'} background={state?.background} log={pushLog}
                        />
                    )}
                    {tab === 'data' && <DataPanel state={state} run={run} />}
                    {tab === 'template' && <>
                    <div className="flex flex-col gap-1 border-b border-slate-200 p-2">
                        <div className="flex gap-1">
                            <input
                                value={templateQuery} onChange={(e) => setTemplateQuery(e.target.value)} placeholder="템플릿 검색"
                                className="min-w-0 flex-1 text-xs" style={{ padding: '2px 6px', marginRight: 0 }} data-testid="hl-template-query"
                                onKeyDown={(e) => { if (e.key === 'Enter') loadTemplates(1); }}
                            />
                            <button className={btn} disabled={!state || templatesBusy} onClick={() => loadTemplates(1)}>검색</button>
                        </div>
                        <label>
                            <input
                                type="checkbox" checked={sameProduct} className="mr-1"
                                onChange={(e) => { setSameProduct(e.target.checked); loadTemplates(1, templateQuery, e.target.checked); }}
                            />
                            지금 문서와 같은 상품만
                        </label>
                    </div>
                    <div className="grid min-h-0 flex-1 grid-cols-2 content-start gap-2 overflow-auto p-2" data-testid="hl-templates">
                        {templates.items.map(tpl => (
                            <button
                                key={tpl.id} title={`${tpl.name} · ${tpl.width}×${tpl.height} mm · ${tpl.pageCount}p`}
                                className="flex flex-col rounded border border-slate-300 bg-white p-1 text-left font-normal text-slate-700 hover:border-indigo-400"
                                style={confirmApplyId === tpl.id ? { borderColor: '#dc2626', borderWidth: 2 } : undefined}
                                onClick={() => applyTemplate(tpl)} data-testid="hl-template"
                            >
                                {tpl.thumbnailUrl
                                    ? <img src={tpl.thumbnailUrl} alt="" className="h-20 w-full object-contain" loading="lazy" />
                                    : <div className="flex h-20 w-full items-center justify-center bg-slate-100 text-slate-400">no image</div>}
                                <div className="mt-1 w-full truncate">{confirmApplyId === tpl.id ? '한 번 더 누르면 교체' : tpl.name || tpl.id}</div>
                            </button>
                        ))}
                        {state && !templatesBusy && templates.items.length === 0 && <div className="col-span-2 text-slate-500">템플릿이 없습니다</div>}
                        {templates.hasNext && (
                            <button className={`${btn} col-span-2`} disabled={templatesBusy} onClick={() => loadTemplates(templates.page + 1)}>더 보기</button>
                        )}
                    </div>
                    </>}
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                <div className="relative min-h-0 min-w-0 flex-1 border border-slate-300" onClick={() => setContextMenu(null)}>
                    <div ref={mountRef} className="h-full w-full" />
                    {/* 선택 옆 툴바 — 선택 박스 bound(캔버스 좌표 = iframe 좌상단 기준)로 호스트가 직접 그린다.
                        끄는 동안(view.mouseDown)과 프레임 편집 중에는 숨긴다. 박스 위에 자리가 없으면 아래에 둔다. */}
                    {bound && sel && sel.count > 0 && state?.view.tool === 'select' && !state.view.mouseDown && (
                        <div
                            className="absolute flex items-center gap-1 rounded border border-slate-300 bg-white p-1 text-xs shadow"
                            style={{ left: Math.max(0, bound.x), top: bound.y >= 40 ? bound.y - 36 : bound.y + bound.h + 8 }}
                            data-testid="hl-selection-bar"
                        >
                            <span className="rounded bg-slate-800 px-2 py-0.5 text-white" data-testid="hl-bound-label">
                                {sel.kind}{sel.size ? ` · ${sel.size.width}×${sel.size.height} mm` : ''}
                            </span>
                            {SELECTION_BAR.filter(b => can(b.command)).map(action)}
                            {sel.image && sel.image.dpi < 250 && (
                                <span className="text-red-600" title="인쇄하기에 해상도가 낮습니다">해상도 낮음 ({Math.round(sel.image.dpi)}dpi)</span>
                            )}
                        </div>
                    )}
                    {/* 프레임 편집 바 — 편집 중에는 캔버스 아래 가운데에 고정한다 (편집 중인 이미지가 프레임 밖으로 넘쳐 보이므로 옆에 붙이지 않는다) */}
                    {frameEditing && (
                        <div
                            className="absolute flex items-center gap-1 rounded border border-slate-300 bg-white p-1 text-xs shadow"
                            style={{ left: '50%', bottom: 16, transform: 'translateX(-50%)' }}
                            data-testid="hl-frame-bar"
                        >
                            <button className={btn} onClick={() => run('frame.stepImageZoom -1', e => e.command('frame.stepImageZoom', { step: -1 }))}>−</button>
                            <span className="w-12 text-center" data-testid="hl-frame-bar-scale">{frameImage ? `${Math.round(frameImage.scale * 100)}%` : '—'}</span>
                            <button className={btn} onClick={() => run('frame.stepImageZoom +1', e => e.command('frame.stepImageZoom', { step: 1 }))}>+</button>
                            <span className="ml-1">각도</span>
                            <NumberField
                                value={Math.round(frameImage?.angle ?? 0)} testId="hl-frame-bar-angle"
                                onCommit={(angle) => run(`frame.setImageAngle ${angle}`, e => e.command('frame.setImageAngle', { angle }))}
                            />
                            {action({ command: 'frame.commit', label: '확정' })}
                            {action({ command: 'frame.rollback', label: '취소' })}
                            {action({ command: 'frame.remove', label: '이미지 빼기' })}
                        </div>
                    )}
                    {/* 배경 제거가 도는 동안 — 캔버스를 가려 선택이 바뀌지 않게 하고 진행 단계를 보여 준다 */}
                    {bgStep && (
                        <div
                            className="absolute inset-0 z-10 flex items-center justify-center bg-white/60"
                            onClick={(e) => e.stopPropagation()} onContextMenu={(e) => e.preventDefault()}
                            role="status" aria-live="polite" data-testid="hl-remove-background-busy"
                        >
                            <div className="flex items-center gap-2 rounded border border-slate-300 bg-white px-3 py-2 text-xs shadow">
                                <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-indigo-500" />
                                {REMOVE_BACKGROUND_STEP_LABEL[bgStep]}
                            </div>
                        </div>
                    )}
                    {contextMenu && (
                        <div
                            className="absolute flex flex-col gap-1 rounded border border-slate-300 bg-white p-1 shadow"
                            style={{ left: contextMenu.x, top: contextMenu.y }}
                            data-testid="hl-context-menu"
                        >
                            {CONTEXT_MENU.map(action)}
                            {REMOVE_BACKGROUND_AVAILABLE && (
                                <button
                                    className={btn} disabled={!(sel?.count === 1 && sel.kind === 'image' && !sel.locked)}
                                    onClick={runRemoveBackground} data-testid="hl-remove-background"
                                >
                                    이미지 배경 제거
                                </button>
                            )}
                        </div>
                    )}
                </div>
                {/* 스프레드 네비게이터 — 캔버스 아래 가로 띠. 썸네일은 state.thumbnails (data URL), 현재 스프레드는 state.spread.current */}
                <div className="flex h-28 shrink-0 items-stretch gap-2 border border-slate-200 p-2 text-xs" data-testid="hl-spreads">
                    <div className="flex w-20 shrink-0 flex-col gap-1">
                        {action({ command: 'spread.add', label: '+ 추가' })}
                        {action({ command: 'spread.duplicate', label: '복제' })}
                        {action({ command: 'spread.remove', label: '삭제' })}
                        <div className="flex gap-1">
                            {action({ command: 'spread.moveUp', label: '←' })}
                            {action({ command: 'spread.moveDown', label: '→' })}
                        </div>
                    </div>
                    <div className="flex min-w-0 flex-1 gap-2 overflow-x-auto">
                        {state?.thumbnails.map(th => (
                            <button
                                key={th.index}
                                className="flex h-full shrink-0 flex-col items-center rounded border bg-white p-1 font-normal text-slate-700"
                                style={{ borderColor: th.index === state.spread.current ? '#5a47e8' : '#cbd5e1', borderWidth: th.index === state.spread.current ? 2 : 1 }}
                                onClick={() => run(`spread.setCurrent ${th.index}`, e => e.command('spread.setCurrent', { index: th.index }))}
                                data-testid="hl-thumb"
                            >
                                <img src={th.url} alt="" className="min-h-0 flex-1 object-contain" />
                                <div>{th.index + 1}</div>
                            </button>
                        ))}
                    </div>
                </div>
                </div>
                <div className="w-72 overflow-auto border border-slate-200 p-2 text-xs">
                    <div data-testid="hl-focus">키보드 포커스: {focusInIframe ? 'iframe (캔버스)' : '호스트'}</div>
                    <div className="mt-1" data-testid="hl-selection">
                        선택: {sel && sel.count > 0
                            ? `${sel.count}개 · ${sel.kind}${sel.size ? ` · ${sel.size.width}×${sel.size.height} mm` : ''}${sel.locked ? ' · 잠김' : ''}`
                            : '없음'}
                    </div>
                    <div>실행 취소 {state?.history.undoCount ?? 0} / 다시 실행 {state?.history.redoCount ?? 0}</div>
                    <div>문서: {state ? `${state.document.size.productWidth}×${state.document.size.productHeight} mm` : '—'}</div>

                    {/* 프레임 · 배경 — 활성 상태는 state.commands. 프레임 편집 중(view.tool === 'frame')에는 이미지의 배율·각도를 바꾼다 */}
                    <div className="mt-2 flex flex-col gap-1 rounded border border-slate-200 p-2" data-testid="hl-frame">
                        <strong>프레임 · 배경</strong>
                        <div className="flex flex-wrap gap-1">{FRAME_BUTTONS.map(action)}</div>
                        {frameEditing && (
                            <div className="flex flex-wrap items-center gap-1" data-testid="hl-frame-edit">
                                <button className={btn} onClick={() => run('frame.stepImageZoom -1', e => e.command('frame.stepImageZoom', { step: -1 }))}>이미지 −</button>
                                <button className={btn} onClick={() => run('frame.stepImageZoom +1', e => e.command('frame.stepImageZoom', { step: 1 }))}>이미지 +</button>
                                각도
                                <NumberField
                                    value={Math.round(frameImage?.angle ?? 0)} testId="hl-frame-angle"
                                    onCommit={(angle) => run(`frame.setImageAngle ${angle}`, e => e.command('frame.setImageAngle', { angle }))}
                                />
                                <span className="text-slate-500" data-testid="hl-frame-state">
                                    {frameImage ? `배율 ${frameImage.scale.toFixed(2)} · ${Math.round(frameImage.angle)}°` : '—'}
                                </span>
                            </div>
                        )}
                        <div className="flex flex-wrap gap-1">{BG_BUTTONS.map(action)}</div>
                    </div>

                    {/* 속성 패널 — 값은 선택 스냅샷에서 읽고, 바꿀 때는 지금 선택된 것에 적용하는 명령을 보낸다 */}
                    {sel && sel.count > 0 && (
                        <div className="mt-2 flex flex-col gap-2 rounded border border-slate-200 p-2" data-testid="hl-props">
                            <strong>속성</strong>
                            {sel.opacity !== null && (
                                <label className="flex items-center justify-between gap-2">
                                    투명도 (%)
                                    <NumberField
                                        value={Math.round(sel.opacity * 100)} testId="hl-opacity"
                                        onCommit={(v) => run('selection.setOpacity', e => e.command('selection.setOpacity', { opacity: Math.min(100, Math.max(0, v)) / 100 }))}
                                    />
                                </label>
                            )}
                            {sel.fill && (
                                <label className="flex items-center justify-between gap-2">
                                    {sel.text ? '글자 색' : '채움 색'} <span className="text-slate-500">{sel.fill.kind} {sel.fill.hex}</span>
                                    <ColorField
                                        hex={sel.fill.hex} testId="hl-fill"
                                        onCommit={(hex) => run('selection.setFill', e => e.command('selection.setFill', { color: { kind: 'rgb', hex } }))}
                                    />
                                </label>
                            )}
                            {/* 칼선 — 칼선을 편집하는 문서(스티커류)에서만 쓸 수 있다 */}
                            {state?.document.showDiecutEdit && (
                                <div className="flex flex-col gap-1" data-testid="hl-dieline">
                                    <label>
                                        <input
                                            type="checkbox" className="mr-1" checked={sel.dieline !== null}
                                            onChange={(ev) => {
                                                const dieline = ev.target.checked ? {} : null;
                                                run(`selection.setDieline ${dieline ? 'on' : 'off'}`, e => e.command('selection.setDieline', { dieline }));
                                            }}
                                        />
                                        칼선
                                    </label>
                                    {sel.dieline && (
                                        <>
                                            <div className="flex gap-1">
                                                {DIELINE_SHAPES.map(s => (
                                                    <button
                                                        key={s.value} className={btn}
                                                        style={sel.dieline?.shape === s.value ? { background: '#c7d2fe' } : undefined}
                                                        onClick={() => run(`selection.setDieline ${s.value}`,
                                                            e => e.command('selection.setDieline', { dieline: { shape: s.value } }))}
                                                    >{s.label}</button>
                                                ))}
                                            </div>
                                            <label className="flex items-center justify-between gap-2">
                                                간격
                                                <NumberField
                                                    value={sel.dieline.offset} testId="hl-dieline-offset"
                                                    onCommit={(offset) => run('selection.setDieline offset',
                                                        e => e.command('selection.setDieline', { dieline: { offset: Math.round(offset) } }))}
                                                />
                                            </label>
                                            {sel.dieline.shape === 'roundRect' && (
                                                <label className="flex items-center justify-between gap-2">
                                                    모서리 (mm)
                                                    <NumberField
                                                        value={sel.dieline.roundRadius} step={0.5}
                                                        onCommit={(roundRadius) => run('selection.setDieline roundRadius',
                                                            e => e.command('selection.setDieline', { dieline: { roundRadius } }))}
                                                    />
                                                </label>
                                            )}
                                        </>
                                    )}
                                </div>
                            )}
                            {/* 후가공 — 문서가 허용하는 종류만 */}
                            {state && state.document.allowAddedworks.length > 0 && sel.count === 1 && (
                                <div className="flex flex-wrap gap-2" data-testid="hl-addedwork">
                                    후가공
                                    {state.document.allowAddedworks.map(kind => (
                                        <label key={kind}>
                                            <input
                                                type="checkbox" className="mr-1" checked={sel.addedwork === kind}
                                                onChange={(ev) => {
                                                    const addedwork = ev.target.checked ? kind : null;
                                                    run(`selection.setAddedwork ${String(addedwork)}`, e => e.command('selection.setAddedwork', { addedwork }));
                                                }}
                                            />
                                            {kind}
                                        </label>
                                    ))}
                                </div>
                            )}
                            {/* 참조색 — 그룹의 색을 모으면(group.collectColor) 같은 색을 쓰는 곳을 한꺼번에 바꿀 수 있다 */}
                            {(sel.kind === 'group' || sel.refFills.length > 0) && (
                                <div className="flex flex-col gap-1" data-testid="hl-ref-fills">
                                    <div className="flex items-center gap-1">
                                        그룹 색
                                        {action({ command: 'group.collectColor', label: '색 모으기' })}
                                        <button
                                            className={btn} disabled={sel.kind !== 'group' || sel.refFills.length < 2}
                                            onClick={() => run('selection.reduceColors [0]', e => e.command('selection.reduceColors', { keep: [0] }))}
                                        >첫 색 하나로</button>
                                    </div>
                                    <div className="flex flex-wrap gap-1">
                                        {sel.refFills.map(c => (
                                            <ColorField
                                                key={c.id} hex={c.color.hex}
                                                onCommit={(hex) => run(`selection.setRefFill ${hex}`,
                                                    e => e.command('selection.setRefFill', { id: c.id, color: { kind: 'rgb', hex } }))}
                                            />
                                        ))}
                                    </div>
                                </div>
                            )}
                            {sel.text && (
                                <>
                                    <label className="flex items-center justify-between gap-2">
                                        폰트
                                        <select
                                            className="w-40 rounded border border-slate-300 text-xs" data-testid="hl-font"
                                            value={sel.text.fontFamily ?? ''}
                                            onChange={(ev) => {
                                                const familyName = ev.target.value;
                                                run(`text.setFontFamily ${familyName}`, e => e.command('text.setFontFamily', { familyName }));
                                            }}
                                        >
                                            {/* 문서에 쓰인 폰트가 목록에 없을 수 있다 */}
                                            {sel.text.fontFamily !== null && !fonts.some(f => f.familyName === sel.text?.fontFamily) && (
                                                <option value={sel.text.fontFamily}>{sel.text.fontFamily}</option>
                                            )}
                                            {fonts.map(f => <option key={f.familyName} value={f.familyName}>{f.name}</option>)}
                                        </select>
                                    </label>
                                    <label className="flex items-center justify-between gap-2">
                                        크기 (pt)
                                        <NumberField
                                            value={sel.text.fontSize} step={0.5} testId="hl-font-size"
                                            onCommit={(size) => run('text.setFontSize', e => e.command('text.setFontSize', { size }))}
                                        />
                                    </label>
                                    <div className="flex items-center justify-between gap-2">
                                        정렬
                                        <div className="flex gap-1">
                                            {TEXT_ALIGN.map(b => (
                                                <button
                                                    key={b.command} className={btn} disabled={!can(b.command)}
                                                    style={sel.text?.align === b.align ? { background: '#c7d2fe' } : undefined}
                                                    onClick={() => run(b.command, e => e.command(b.command))}
                                                >{b.label}</button>
                                            ))}
                                        </div>
                                    </div>
                                    {sel.text.editing && <div className="text-slate-500">글자 편집 중 — 블록 {sel.text.editing.start}~{sel.text.editing.end} 에만 적용</div>}
                                </>
                            )}
                        </div>
                    )}
                    <hr className="my-2" />
                    <pre className="whitespace-pre-wrap" data-testid="hl-log">{log.join('\n')}</pre>
                </div>
            </div>
        </div>
    );
}
