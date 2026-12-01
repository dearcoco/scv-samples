// 에디터 화면 — scv-base-editor 는 캔버스만 그린다. 그 둘레의 UI 는 전부 이 페이지(호스트)가 만든다:
//   위   — [저장] [취소] 와 진행 상태
//   왼쪽 — PDF 쪽 목록 (끌어서 스프레드에 놓는다)
//   가운데 — 에디터 iframe 과 확대 · 축소 버튼
//   아래 — 스프레드 목록 (고르기 · 더하기 · 지우기, PDF 쪽을 받는 곳)
// 끌어다 놓기는 호스트의 DOM 안에서만 일어난다. 놓으면 `pdfPage.place` 명령을 보낸다.
//  - 놓는 곳은 둘이다: 아래 스프레드 목록의 한 장, 그리고 캔버스(지금 스프레드).
//  - iframe 은 호스트의 끌기 이벤트를 받지 못한다 — 끄는 동안만 iframe 위에 투명한 판을 덮어 그 판이 받는다.
//  - 그 스프레드에 이미 앉아 있는 쪽은 놓을 수 없다 (같은 쪽을 다시 앉히면 사용자가 맞춰 둔 크기 · 위치가 사라진다).
import { useState, type CSSProperties, type DragEvent, type RefObject } from 'react';
import type { ScvBaseEditorPdfPage, ScvBaseEditorThumbnail } from '../../sdk/loadSdk.js';

const PDF_PAGE_MIME = 'application/x-scv-sample-pdf-page';

const bar: CSSProperties = {
    background: '#fff', borderBottom: '1px solid #cbd5e1', padding: '10px 24px', display: 'flex', alignItems: 'center', gap: 10,
};
const panelTitle: CSSProperties = { fontSize: 13, fontWeight: 700, color: '#334155', padding: '8px 10px', display: 'flex', alignItems: 'center', gap: 6 };
const smallBtn: CSSProperties = { padding: '0 8px', fontSize: 14, lineHeight: '22px' };
const badge: CSSProperties = {
    position: 'absolute', left: 4, bottom: 4, background: 'rgba(15,23,42,0.75)', color: '#fff', fontSize: 11, padding: '0 5px', borderRadius: 3,
};

function hasPdfPage(e: DragEvent): boolean {
    return Array.from(e.dataTransfer.types).includes(PDF_PAGE_MIME);
}

/** 놓을 수 있으면 받는다 — preventDefault 를 해야 브라우저가 drop 을 준다. */
function allowDrop(e: DragEvent, allowed: boolean): void {
    if (!allowed || !hasPdfPage(e)) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
}

export type EditorBusy = 'place' | 'save' | 'pdf' | null;

export function EditorPanel({
    mountRef, ready, busy, status, pdfUrl, error, pages, thumbnails, placed, currentSpread,
    onSave, onCancel, onSelectSpread, onPlace, onAddSpread, onRemoveSpread, onZoomIn, onZoomOut,
}: {
    mountRef: RefObject<HTMLDivElement>;
    /** 에디터가 떠서 명령을 받을 수 있다. */
    ready: boolean;
    /** 응답을 기다리는 일 — 그동안 버튼을 막는다. */
    busy: EditorBusy;
    status: string;
    pdfUrl: string | null;
    error: string | null;
    pages: readonly ScvBaseEditorPdfPage[];
    /** 스프레드 순서대로 (thumbnails.changed). */
    thumbnails: readonly ScvBaseEditorThumbnail[];
    /** 스프레드마다 앉힌 쪽의 번호 — 호스트가 기억한다. */
    placed: readonly (number | null)[];
    currentSpread: number;
    onSave: () => void;
    onCancel: () => void;
    onSelectSpread: (index: number) => void;
    onPlace: (spreadIndex: number, pageNumber: number) => void;
    onAddSpread: () => void;
    onRemoveSpread: () => void;
    onZoomIn: () => void;
    onZoomOut: () => void;
}) {
    const idle = ready && busy === null;
    // 지금 끌고 있는 쪽 — dragover 에서는 dataTransfer 의 값을 읽을 수 없어 따로 기억한다.
    const [dragPage, setDragPage] = useState<number | null>(null);
    // 놓아 둔 곳 표시
    const [dropTarget, setDropTarget] = useState<number | 'canvas' | null>(null);
    const canDropOn = (spreadIndex: number): boolean =>
        idle && dragPage !== null && spreadIndex >= 0 && spreadIndex < thumbnails.length && placed[spreadIndex] !== dragPage;
    const drop = (e: DragEvent, spreadIndex: number): void => {
        e.preventDefault();
        const nr = Number(e.dataTransfer.getData(PDF_PAGE_MIME));
        setDragPage(null);
        setDropTarget(null);
        if (Number.isInteger(nr) && nr > 0 && placed[spreadIndex] !== nr) onPlace(spreadIndex, nr);
    };
    return (
        <section style={{ flex: 1, minWidth: 0, background: '#e5e7eb', display: 'flex', flexDirection: 'column' }}>
            <div style={bar}>
                <button onClick={onSave} disabled={!idle} title="프로젝트를 만들고 PDF 까지 만든다">
                    {busy === 'save' ? '저장 중…' : busy === 'pdf' ? 'PDF 생성 중…' : '저장'}
                </button>
                <button onClick={onCancel} style={{ background: '#fff', color: '#1e293b', border: '1px solid #94a3b8' }}>취소</button>
                <span style={{ color: '#475569', fontSize: 14, marginLeft: 8 }} data-testid="editor-status">{status}</span>
                {pdfUrl && <a href={pdfUrl} target="_blank" rel="noreferrer" style={{ fontSize: 14 }}>PDF 직접 받기</a>}
                {error && <span style={{ color: 'red', fontSize: 14 }} data-testid="editor-error">error: {error}</span>}
            </div>

            <div style={{ flex: 1, display: 'flex', minHeight: 0 }}>
                {/* PDF 쪽 목록 — 끌기의 출발점 */}
                <div style={{ width: 150, flex: 'none', background: '#f8fafc', borderRight: '1px solid #cbd5e1', overflowY: 'auto' }}>
                    <div style={panelTitle}>PDF 페이지 ({pages.length})</div>
                    <ul style={{ listStyle: 'none', margin: 0, padding: '0 10px 10px', display: 'flex', flexDirection: 'column', gap: 10 }}>
                        {pages.map((p) => (
                            <li
                                key={p.pageNumber}
                                data-pdf-page={p.pageNumber}
                                draggable={ready}
                                onDragStart={(e) => {
                                    e.dataTransfer.setData(PDF_PAGE_MIME, String(p.pageNumber));
                                    e.dataTransfer.effectAllowed = 'copy';
                                    setDragPage(p.pageNumber);
                                }}
                                onDragEnd={() => { setDragPage(null); setDropTarget(null); }}
                                style={{ position: 'relative', cursor: ready ? 'grab' : 'default', border: '1px solid #cbd5e1', background: '#fff' }}
                            >
                                {/* 에디터가 같은 주소를 CORS 로 읽는다 — 여기서도 crossOrigin 으로 받아야 한다. CORS 없이 먼저 받으면
                                    CDN 이 CORS 헤더 없는 응답을 캐시해 에디터 쪽 로딩이 실패한다. */}
                                <img src={p.thumbUrl} alt={`page ${p.pageNumber}`} draggable={false} crossOrigin="anonymous" style={{ display: 'block', width: '100%' }} />
                                <span style={badge}>{p.pageNumber}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* 에디터 — SDK 가 이 안에 iframe 을 만든다. 크기는 호스트가 정한다. */}
                <div style={{ flex: 1, minWidth: 0, position: 'relative' }}>
                    <div ref={mountRef} className="[&>iframe]:h-full [&>iframe]:w-full [&>iframe]:border-0" style={{ position: 'absolute', inset: 0 }} />
                    {dragPage !== null && (
                        <div
                            data-testid="canvas-drop"
                            onDragOver={(e) => allowDrop(e, canDropOn(currentSpread))}
                            onDragEnter={() => setDropTarget('canvas')}
                            onDragLeave={() => setDropTarget(null)}
                            onDrop={(e) => drop(e, currentSpread)}
                            style={{
                                position: 'absolute', inset: 0, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', padding: 16,
                                background: dropTarget === 'canvas' && canDropOn(currentSpread) ? 'rgba(37,99,235,0.12)' : 'transparent',
                                outline: canDropOn(currentSpread) ? '2px dashed #2563eb' : 'none', outlineOffset: -6,
                            }}
                        >
                            <span style={{ background: 'rgba(15,23,42,0.75)', color: '#fff', fontSize: 13, padding: '4px 10px', borderRadius: 4 }}>
                                {canDropOn(currentSpread)
                                    ? `여기에 놓으면 스프레드 ${currentSpread + 1} 에 ${dragPage}쪽을 앉힙니다`
                                    : `스프레드 ${currentSpread + 1} 에는 이미 ${dragPage}쪽이 앉아 있습니다`}
                            </span>
                        </div>
                    )}
                    <div style={{ position: 'absolute', right: 12, top: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <button title="확대" aria-label="확대" onClick={onZoomIn} disabled={!ready} style={smallBtn}>＋</button>
                        <button title="축소" aria-label="축소" onClick={onZoomOut} disabled={!ready} style={smallBtn}>－</button>
                    </div>
                </div>
            </div>

            {/* 스프레드 목록 — 놓는 곳 */}
            <div style={{ flex: 'none', background: '#f8fafc', borderTop: '1px solid #cbd5e1' }}>
                <div style={panelTitle}>
                    스프레드 ({thumbnails.length})
                    <button title="스프레드 추가" onClick={onAddSpread} disabled={!idle} style={smallBtn}>+</button>
                    <button title="지금 스프레드 삭제" onClick={onRemoveSpread} disabled={!idle || thumbnails.length <= 1} style={smallBtn}>−</button>
                </div>
                <ul style={{ listStyle: 'none', margin: 0, padding: '0 10px 10px', display: 'flex', gap: 10, overflowX: 'auto' }}>
                    {thumbnails.map((thumb, idx) => (
                        <li
                            key={idx}
                            data-spread-index={idx}
                            onClick={() => { if (idle) onSelectSpread(idx); }}
                            onDragOver={(e) => allowDrop(e, canDropOn(idx))}
                            onDragEnter={() => setDropTarget(idx)}
                            onDrop={(e) => drop(e, idx)}
                            style={{
                                position: 'relative', flex: 'none', height: 96, minWidth: 60, cursor: 'pointer', background: '#fff',
                                border: idx === currentSpread ? '2px solid #2563eb' : '1px solid #cbd5e1',
                                outline: dropTarget === idx && canDropOn(idx) ? '3px solid #f97316' : 'none',
                                opacity: dragPage !== null && !canDropOn(idx) ? 0.45 : 1,
                            }}
                        >
                            {thumb.url && <img src={thumb.url} alt={`spread ${idx + 1}`} draggable={false} style={{ display: 'block', height: '100%' }} />}
                            <span style={badge}>{idx + 1}</span>
                            {placed[idx] != null && <span style={{ ...badge, left: 'auto', right: 4, background: '#2563eb' }}>P{placed[idx]}</span>}
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}
