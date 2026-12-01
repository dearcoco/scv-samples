import type { PdfCheckResult, PrintOrderInfo, TemplarStatus } from './types.js';
import { IssueCard } from './IssueCard.js';
import { InspectionItemList } from './InspectionItemList.js';
import { isIssueCardError } from './check-line.js';

export const CHECK_RESULT_PANEL_WIDTH = 460;

/** 좌측 "상세보고서" 패널: 이슈카드(사이즈/건수 에러일 때) + troubleLines 목록. */
export function PdfCheckResultPanel({
    report, order, lastError, canEdit, onEdit
}: {
    report: PdfCheckResult | null;
    order: PrintOrderInfo;
    lastError: TemplarStatus;
    canEdit: boolean;
    onEdit: () => void;
}) {
    return (
        <aside
            style={{
                width: CHECK_RESULT_PANEL_WIDTH,
                flex: 'none',
                background: '#1f2a44',
                color: '#e2e8f0',
                padding: '28px 24px',
                boxSizing: 'border-box'
            }}
        >
            <h2 style={{ margin: 0, fontSize: 30, fontWeight: 400, paddingBottom: 12, borderBottom: '1px solid #64748b' }}>상세보고서</h2>
            <p style={{ fontSize: 17, lineHeight: 1.5, margin: '16px 0 20px' }}>
                아래 보고서의 항목을 선택하면 상세내용과 미리보기상의 위치를 확인할 수 있습니다.
            </p>
            {isIssueCardError(lastError) ? (
                <IssueCard order={order} canEdit={canEdit} onEdit={onEdit} />
            ) : (
                // 사이즈 · 건수 에러가 아닌 점검 항목 — 예제를 돌려 볼 수 있게 에디터로 여는 버튼만 둔다.
                <p style={{ margin: '0 0 16px' }}>
                    <button onClick={onEdit} disabled={!canEdit}>에디터로 열기</button>
                </p>
            )}
            <InspectionItemList items={report?.troubleLines ?? []} />
        </aside>
    );
}
