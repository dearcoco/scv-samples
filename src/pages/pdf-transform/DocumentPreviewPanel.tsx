import type { CSSProperties } from 'react';
import type { PdfCheckResult, PrintOrderInfo } from './types.js';
import { PageNavigation } from './PageNavigation.js';
import { PageView } from './PageView.js';
import { thumbUrl, type ThumbMode } from './check-line.js';

const ZOOM_STEP = 1.25;
const ZOOM_MIN = 0.25;
const ZOOM_MAX = 4;

const toolBtn: CSSProperties = {
    background: 'transparent', border: 'none', color: '#334155', fontSize: 22, padding: '4px 10px', cursor: 'pointer', fontWeight: 400
};

function segBtn(active: boolean): CSSProperties {
    return {
        background: active ? '#475569' : '#fff',
        color: active ? '#fff' : '#1e293b',
        border: '1px solid #64748b',
        borderRadius: 0,
        padding: '4px 12px',
        fontSize: 18,
        fontWeight: 400,
        cursor: 'pointer'
    };
}

/** 우측 문서 프리뷰 패널: 툴바(확대/축소/맞춤, 교정전|교정후) + 큰 썸네일 + 작은 썸네일 열. */
export function DocumentPreviewPanel({
    report, order, loading, error, viewMode, onViewMode, currentPage, onSelectPage, zoom, onZoom
}: {
    report: PdfCheckResult | null;
    order: PrintOrderInfo;
    loading: boolean;
    error: string | null;
    viewMode: ThumbMode;
    onViewMode: (mode: ThumbMode) => void;
    currentPage: number;
    onSelectPage: (pageNumber: number) => void;
    zoom: number;
    onZoom: (zoom: number) => void;
}) {
    const clamp = (z: number) => Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, z));
    return (
        <section style={{ flex: 1, minWidth: 0, background: '#e5e7eb', display: 'flex', flexDirection: 'column' }}>
            <div style={{ background: '#fff', borderBottom: '1px solid #cbd5e1', padding: '10px 24px', display: 'flex', alignItems: 'center', gap: 6 }}>
                <button style={toolBtn} title="확대" onClick={() => onZoom(clamp(zoom * ZOOM_STEP))}>⊕</button>
                <button style={toolBtn} title="축소" onClick={() => onZoom(clamp(zoom / ZOOM_STEP))}>⊖</button>
                <button style={toolBtn} title="맞춤" onClick={() => onZoom(1)}>⤢</button>
                <span style={{ width: 1, height: 28, background: '#cbd5e1', margin: '0 12px' }} />
                <span style={{ display: 'inline-flex' }}>
                    <button style={segBtn(viewMode === 'before')} onClick={() => onViewMode('before')}>교정전</button>
                    <button style={segBtn(viewMode === 'after')} onClick={() => onViewMode('after')}>교정후</button>
                </span>
            </div>
            {loading && <p style={{ padding: 24, color: '#475569' }}>점검결과를 불러오는 중…</p>}
            {error && <p style={{ padding: 24, color: 'red' }}>점검결과 로딩 실패: {error}</p>}
            {report && (
                <div style={{ flex: 1, display: 'flex', minHeight: 0 }}>
                    <PageView src={thumbUrl(report, viewMode, currentPage, 'large')} zoom={zoom} />
                    <PageNavigation report={report} order={order} viewMode={viewMode} currentPage={currentPage} onSelectPage={onSelectPage} />
                </div>
            )}
        </section>
    );
}
