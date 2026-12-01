import type { CSSProperties } from 'react';
import type { PrintOrderInfo } from './types.js';

const card: CSSProperties = {
    background: '#5b3a44',
    borderRadius: 6,
    padding: '20px 24px',
    marginBottom: 16,
    color: '#f1f5f9',
    lineHeight: 1.6
};

/** 사이즈 에러 이슈카드. "수정 후 다시 업로드 해주세요." 아래에 에디터로 수정하기 버튼이 붙는다. */
export function IssueCard({ order, canEdit, onEdit }: { order: PrintOrderInfo; canEdit: boolean; onEdit: () => void }) {
    return (
        <div style={card}>
            <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 12 }}>
                <span aria-hidden style={{ marginRight: 10 }}>⤢</span>페이지 사이즈 에러
            </div>
            <p style={{ margin: '0 0 8px' }}>사이즈가 일치하지 않습니다.</p>
            <p style={{ margin: '0 0 8px' }}>
                주문서내용은{' '}
                <strong style={{ color: '#4ade80' }}>{order.editWidth}×{order.editHeight}mm</strong>{' '}
                이지만 첨부파일내용의 사이즈가 틀립니다.
            </p>
            <p style={{ margin: '0 0 12px' }}>수정 후 다시 업로드 해주세요.</p>
            <button
                onClick={onEdit}
                disabled={!canEdit}
                style={{
                    background: canEdit ? '#f8fafc' : '#94a3b8',
                    color: '#1f2a44',
                    border: 'none',
                    borderRadius: 6,
                    padding: '10px 18px',
                    fontWeight: 700,
                    cursor: canEdit ? 'pointer' : 'default',
                    marginBottom: 12
                }}
            >
                에디터로 수정하기
            </button>
            <p style={{ margin: 0 }}>
                <a href="#/pdf-transform" onClick={(e) => e.preventDefault()} style={{ color: '#cbd5e1', textDecoration: 'none' }}>
                    자세히 알아보기 (도움말) &gt;
                </a>
            </p>
        </div>
    );
}
