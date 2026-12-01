// 검수용 에디터 1 의 자산 사이드바 패널 — 클립아트 / 로고 / 텍스트 프리셋 / 내 이미지 / 사진 / 배경 / 내 디자인 공용.
// 배경 탭만 다르다 — 누르면 삽입이 아니라 현재 스프레드의 배경이 바뀌고, 끌어다 놓기는 프레임 위에서만 들어간다.
// 목록·삽입·업로드는 전부 에디터에 명령으로 맡긴다 (호스트는 /api 를 부르지 않는다).
// 썸네일은 눌러서 넣거나 캔버스로 끌어다 놓는다.
// 끌어다 놓기에 HTML5 드래그(draggable)는 쓸 수 없다 — 브라우저가 부모 페이지에서 시작한 드래그를 다른 출처의 iframe 으로
// 넘겨주지 않는다 (iframe 은 dragover / drop 을 받지 못하고 커서는 금지 모양이 된다).
// 대신 호스트가 포인터를 직접 따라간다: 썸네일에 setPointerCapture 를 걸면 포인터가 iframe 위로 가도 이벤트가 계속 온다.
//   끌기 시작 → drag.start / 캔버스 위에 있는 동안 → drag.over { x, y } (프레임당 한 번) / 놓음 → drag.drop { x, y } 또는 drag.end
// 좌표는 캔버스 좌표 — iframe 좌상단이 원점이다.
import { useEffect, useRef, useState } from 'react';
import type { EmbedClient, ScvBaseEditorAsset, ScvBaseEditorBackgroundState } from '../../sdk/loadSdk.js';

type Embed = EmbedClient<'scv-base-editor'>;
export type AssetKind = 'clipart' | 'logo' | 'textPreset' | 'myImage' | 'photo' | 'background' | 'myDesign';

const SEARCH_PLACEHOLDER: Record<Exclude<AssetKind, 'myImage'>, string> = {
    clipart: '클립아트 검색',
    logo: '로고 검색',
    textPreset: '텍스트 검색',
    photo: '사진 검색',
    background: '배경 검색',
    myDesign: '내 디자인 검색',
};

/** 종류별 목록 명령 — 내 이미지는 검색이 없다. */
function listAssets(embed: Embed, kind: AssetKind, query: string, page: number) {
    switch (kind) {
        case 'clipart': return embed.command('clipart.list', { query, page });
        case 'logo': return embed.command('logo.list', { query, page });
        case 'textPreset': return embed.command('textPreset.list', { query, page });
        case 'myImage': return embed.command('myImage.list', { page });
        case 'photo': return embed.command('photo.list', { query, page });
        case 'background': return embed.command('background.list', { query, page });
        case 'myDesign': return embed.command('myDesign.list', { query, page });
    }
}

function insertAsset(embed: Embed, kind: AssetKind, id: string) {
    switch (kind) {
        case 'clipart': return embed.command('clipart.insert', { id });
        case 'logo': return embed.command('logo.insert', { id });
        case 'textPreset': return embed.command('textPreset.insert', { id });
        case 'myImage': return embed.command('myImage.insert', { id });
        case 'photo': return embed.command('photo.insert', { id });
        // 배경은 삽입이 아니다 — 현재 스프레드의 배경을 바꾼다.
        case 'background': return embed.command('background.setImage', { id });
        case 'myDesign': return embed.command('myDesign.insert', { id });
    }
}

export interface AssetPanelProps {
    readonly kind: AssetKind;
    readonly getEmbed: () => Embed | null;
    /** 에디터가 로드됐는지 — 로드 전에는 목록을 받지 않는다. */
    readonly ready: boolean;
    /** 지금 선택이 프레임 하나인지 — 내 이미지의 "프레임에" 버튼. */
    readonly frameSelected: boolean;
    /** 현재 스프레드의 배경 — 배경 탭의 단색 · 제거 버튼. */
    readonly background?: ScvBaseEditorBackgroundState | null;
    readonly log: (line: string) => void;
}

const btn = 'px-2 py-1 text-xs rounded border border-slate-300 bg-white text-slate-800 font-normal hover:bg-slate-100 '
    + 'disabled:opacity-40 disabled:hover:bg-white';

const errorText = (e: unknown): string => (e instanceof Error ? e.message : String(e));

export function AssetPanel({ kind, getEmbed, ready, frameSelected, background, log }: AssetPanelProps) {
    const colorRef = useRef<HTMLInputElement | null>(null);
    const [items, setItems] = useState<ScvBaseEditorAsset[]>([]);
    const [page, setPage] = useState(0);
    const [hasNext, setHasNext] = useState(false);
    const [busy, setBusy] = useState(false);
    const [query, setQuery] = useState('');
    const fileRef = useRef<HTMLInputElement | null>(null);
    /** 진행 중인 포인터 드래그. dragging 은 5px 넘게 움직인 뒤부터 true (그 전에는 클릭일 수 있다). */
    const dragRef = useRef<{
        item: ScvBaseEditorAsset; startX: number; startY: number; dragging: boolean;
        pending: { x: number; y: number } | null; frame: number | null;
    } | null>(null);
    /** 드래그로 끝난 pointerup 뒤에 따라오는 click 을 한 번 무시한다. */
    const suppressClickRef = useRef(false);
    const [ghost, setGhost] = useState<{ x: number; y: number; url: string | null; over: boolean } | null>(null);

    /** 화면 좌표 → 캔버스 좌표. iframe 밖이면 null. */
    function canvasPoint(clientX: number, clientY: number): { x: number; y: number } | null {
        const rect = getEmbed()?.iframe.getBoundingClientRect();
        if (!rect) return null;
        const x = clientX - rect.left;
        const y = clientY - rect.top;
        return x >= 0 && y >= 0 && x <= rect.width && y <= rect.height ? { x, y } : null;
    }

    function onPointerDown(e: React.PointerEvent<HTMLDivElement>, item: ScvBaseEditorAsset): void {
        if (e.button !== 0 || (e.target as Element).closest('button')) return;
        dragRef.current = { item, startX: e.clientX, startY: e.clientY, dragging: false, pending: null, frame: null };
        // 포인터가 iframe 위로 넘어가도 move / up 을 계속 받는다.
        try {
            e.currentTarget.setPointerCapture(e.pointerId);
        } catch { /* 이미 끝난 포인터 — 캡처 없이도 썸네일 위에서는 동작한다 */ }
    }

    function onPointerMove(e: React.PointerEvent<HTMLDivElement>): void {
        const d = dragRef.current;
        if (!d) return;
        if (!d.dragging) {
            if (Math.hypot(e.clientX - d.startX, e.clientY - d.startY) < 5) return;
            d.dragging = true;
            call(`drag.start ${kind}`, embed => embed.command('drag.start', { kind, id: d.item.id }));
        }
        const point = canvasPoint(e.clientX, e.clientY);
        setGhost({ x: e.clientX, y: e.clientY, url: d.item.thumbnailUrl, over: point !== null });
        if (!point) return;
        // drag.over 는 프레임당 한 번 — 마지막 좌표만 보낸다.
        d.pending = point;
        if (d.frame === null) {
            d.frame = requestAnimationFrame(() => {
                d.frame = null;
                const p = d.pending;
                d.pending = null;
                if (p && dragRef.current === d) void getEmbed()?.command('drag.over', p).catch(() => { /* 다음 프레임이 다시 보낸다 */ });
            });
        }
    }

    function onPointerUp(e: React.PointerEvent<HTMLDivElement>, cancelled = false): void {
        const d = dragRef.current;
        dragRef.current = null;
        if (!d) return;
        if (d.frame !== null) cancelAnimationFrame(d.frame);
        setGhost(null);
        if (!d.dragging) return;   // 움직이지 않았다 — click 이 이어서 온다
        suppressClickRef.current = true;
        const point = cancelled ? null : canvasPoint(e.clientX, e.clientY);
        if (point) call(`drag.drop ${kind} (${Math.round(point.x)}, ${Math.round(point.y)})`, embed => embed.command('drag.drop', point));
        else call('drag.end', embed => embed.command('drag.end'));
    }
    const logRef = useRef(log);
    logRef.current = log;

    function load(nextPage: number, q = query): void {
        const embed = getEmbed();
        if (!embed) return;
        setBusy(true);
        listAssets(embed, kind, q, nextPage).then(
            (res) => {
                // 내 이미지의 2쪽 이후는 새로 받은 항목만 온다 — 뒤에 붙인다.
                setItems(prev => (nextPage === 1 ? res.items : [...prev, ...res.items]));
                setPage(res.page);
                setHasNext(res.hasNext);
                logRef.current(`${kind}.list p${res.page} (${res.items.length})`);
            },
            (e: unknown) => logRef.current(`ERR ${kind}.list: ${errorText(e)}`),
        ).finally(() => setBusy(false));
    }

    // 에디터가 로드되면 첫 쪽을 받는다.
    useEffect(() => {
        if (ready) load(1);
        // 탭을 열 때 한 번 — load 는 매 렌더 새 함수라 의존성에 넣지 않는다.
    }, [ready]);

    function call(label: string, fn: (embed: Embed) => Promise<unknown>, after?: () => void): void {
        const embed = getEmbed();
        if (!embed) return;
        fn(embed).then(
            () => { logRef.current(`ok ${label}`); after?.(); },
            (e: unknown) => logRef.current(`ERR ${label}: ${errorText(e)}`),
        );
    }

    function insert(item: ScvBaseEditorAsset): void {
        const label = kind === 'background' ? 'background.setImage' : `${kind}.insert`;
        call(`${label} ${item.name || item.id}`, embed => insertAsset(embed, kind, item.id));
    }

    function upload(file: File): void {
        const embed = getEmbed();
        if (!embed) return;
        setBusy(true);
        // File 은 postMessage 를 그대로 건넌다 — 올리는 것은 iframe 의 에디터다.
        embed.command('myImage.upload', { file }).then(
            (item) => { setItems(prev => [item, ...prev]); logRef.current(`ok myImage.upload ${item.name}`); },
            (e: unknown) => logRef.current(`ERR myImage.upload: ${errorText(e)}`),
        ).finally(() => setBusy(false));
    }

    return (
        <>
            <div className="flex flex-col gap-1 border-b border-slate-200 p-2">
                {kind !== 'myImage' ? (
                    <div className="flex gap-1">
                        <input
                            value={query} onChange={(e) => setQuery(e.target.value)} placeholder={SEARCH_PLACEHOLDER[kind]}
                            className="min-w-0 flex-1 text-xs" style={{ padding: '2px 6px', marginRight: 0 }}
                            onKeyDown={(e) => { if (e.key === 'Enter') load(1); }}
                        />
                        <button className={btn} disabled={!ready || busy} onClick={() => load(1)}>검색</button>
                    </div>
                ) : (
                    <div className="flex gap-1">
                        <input
                            ref={fileRef} type="file" accept="image/*" className="hidden" data-testid="hl-upload-input"
                            onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) upload(file);
                                e.target.value = '';
                            }}
                        />
                        <button className={btn} disabled={!ready || busy} onClick={() => fileRef.current?.click()}>+ 이미지 올리기</button>
                        <button className={btn} disabled={!ready || busy} onClick={() => load(1)}>새로 고침</button>
                    </div>
                )}
                {kind === 'background' && (
                    <div className="flex flex-wrap items-center gap-1" data-testid="hl-background">
                        <input ref={colorRef} type="color" defaultValue="#fff2cc" style={{ padding: 0, width: 36, height: 24, marginRight: 0 }} />
                        <button
                            className={btn} disabled={!ready}
                            onClick={() => {
                                const hex = colorRef.current?.value ?? '#ffffff';
                                call(`background.setColor ${hex}`, embed => embed.command('background.setColor', { color: { kind: 'rgb', hex } }));
                            }}
                        >단색으로</button>
                        <button
                            className={btn} disabled={!ready || !background?.hasBackground}
                            onClick={() => call('background.clear', embed => embed.command('background.clear'))}
                        >배경 제거</button>
                        <span className="text-slate-500" data-testid="hl-background-state">
                            {background?.hasBackground ? (background.color ? `단색 ${background.color.hex}` : '사진') : '없음'}
                            {background?.editMode ? ' · 편집 모드' : ''}
                        </span>
                    </div>
                )}
                <div className="text-slate-500">
                    {kind === 'background' ? '누르면 배경으로 · 끌어다 놓기는 프레임 위에서만' : '눌러서 넣거나 캔버스로 끌어다 놓기'}
                </div>
            </div>
            <div className="grid min-h-0 flex-1 grid-cols-2 content-start gap-2 overflow-auto p-2" data-testid={`hl-assets-${kind}`}>
                {items.map(item => (
                    <div
                        key={item.id} title={item.name} data-testid="hl-asset"
                        className="flex cursor-grab select-none flex-col rounded border border-slate-300 bg-white p-1 text-slate-700 hover:border-indigo-400"
                        onClick={() => {
                            if (suppressClickRef.current) { suppressClickRef.current = false; return; }
                            insert(item);
                        }}
                        onPointerDown={(e) => onPointerDown(e, item)}
                        onPointerMove={onPointerMove}
                        onPointerUp={(e) => onPointerUp(e)}
                        onPointerCancel={(e) => onPointerUp(e, true)}
                    >
                        {item.thumbnailUrl
                            ? <img src={item.thumbnailUrl} alt="" className="pointer-events-none h-20 w-full object-contain" loading="lazy" draggable={false} />
                            : <div className="flex h-20 w-full items-center justify-center bg-slate-100 text-slate-400">no image</div>}
                        <div className="mt-1 w-full truncate">{item.name || item.id}</div>
                        {(kind === 'myImage' || kind === 'photo' || kind === 'myDesign') && (
                            <div className="mt-1 flex gap-1">
                                {kind !== 'myDesign' && (
                                    <button
                                        className={btn} disabled={!frameSelected}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            if (kind === 'photo') call('photo.insertToFrame', embed => embed.command('photo.insertToFrame', { id: item.id }));
                                            else call('myImage.insertToFrame', embed => embed.command('myImage.insertToFrame', { id: item.id }));
                                        }}
                                    >프레임에</button>
                                )}
                                {kind !== 'photo' && (
                                    <button
                                        className={btn}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            const done = () => setItems(prev => prev.filter(x => x.id !== item.id));
                                            if (kind === 'myDesign') call('myDesign.delete', embed => embed.command('myDesign.delete', { id: item.id }), done);
                                            else call('myImage.delete', embed => embed.command('myImage.delete', { id: item.id }), done);
                                        }}
                                    >삭제</button>
                                )}
                                {kind === 'myDesign' && item.pageCount !== undefined && <span className="text-slate-500">{item.pageCount}p</span>}
                            </div>
                        )}
                    </div>
                ))}
                {ready && !busy && items.length === 0 && <div className="col-span-2 text-slate-500">항목이 없습니다</div>}
                {hasNext && <button className={`${btn} col-span-2`} disabled={busy} onClick={() => load(page + 1)}>더 보기</button>}
            </div>
            {/* 끄는 동안 포인터를 따라다니는 그림 — 호스트가 그린다 (iframe 위에서도 보이도록 fixed). */}
            {ghost && (
                <div
                    className="pointer-events-none fixed z-50 rounded border bg-white/80 p-1 shadow"
                    style={{ left: ghost.x + 8, top: ghost.y + 8, borderColor: ghost.over ? '#5a47e8' : '#cbd5e1', opacity: ghost.over ? 0.9 : 0.6 }}
                    data-testid="hl-drag-ghost"
                >
                    {ghost.url ? <img src={ghost.url} alt="" className="h-12 w-12 object-contain" /> : <div className="h-12 w-12 bg-slate-200" />}
                </div>
            )}
        </>
    );
}
