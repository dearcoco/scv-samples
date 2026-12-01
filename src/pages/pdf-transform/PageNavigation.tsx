import type { PdfCheckResult, PrintOrderInfo } from './types.js';
import { isSizeMismatch, pageLabel, sortedPages, thumbUrl, type ThumbMode } from './check-line.js';

/** 우측 작은 썸네일 열. 라벨 `1앞-116.8×80.8`, 사이즈 불일치면 빨간 ⓧ. */
export function PageNavigation({
    report, order, viewMode, currentPage, onSelectPage
}: {
    report: PdfCheckResult;
    order: PrintOrderInfo;
    viewMode: ThumbMode;
    currentPage: number;
    onSelectPage: (pageNumber: number) => void;
}) {
    return (
        <div style={{ width: 200, flex: 'none', padding: '24px 16px', display: 'flex', flexDirection: 'column', gap: 24, overflowY: 'auto' }}>
            {sortedPages(report).map((page) => {
                const active = page.pageNumber === currentPage;
                const mismatch = isSizeMismatch(page, order);
                return (
                    <button
                        key={page.pageNumber}
                        onClick={() => onSelectPage(page.pageNumber)}
                        style={{
                            background: 'transparent', border: 'none', padding: 0, cursor: 'pointer',
                            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, color: '#1e293b', fontWeight: 400
                        }}
                    >
                        <img
                            src={thumbUrl(report, viewMode, page.pageNumber, 'small')}
                            alt=""
                            // PageView 와 같은 이유 — 엔진이 crossOrigin 으로 다시 읽는 URL 의 캐시를 오염시키지 않는다.
                            crossOrigin="anonymous"
                            style={{
                                width: '100%', background: '#fff',
                                border: active ? '2px solid #2563eb' : '1px solid #cbd5e1',
                                boxShadow: '0 1px 4px rgba(0,0,0,0.15)'
                            }}
                        />
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: '#fff', border: '1px solid #cbd5e1', borderRadius: 4, padding: '4px 8px', fontSize: 15 }}>
                            {mismatch && <span aria-label="사이즈 불일치" style={{ color: '#dc2626', fontSize: 18, lineHeight: 1 }}>ⓧ</span>}
                            {pageLabel(page, order)}
                        </span>
                    </button>
                );
            })}
        </div>
    );
}
