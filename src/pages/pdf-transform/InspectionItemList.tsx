import type { TroubleLine } from './types.js';

/** troubleLines 한 줄: ⓘ 설명 [건수]. (항목 선택 시 미리보기 위치 표시는 이번 범위 밖.) */
export function InspectionItem({ line }: { line: TroubleLine }) {
    return (
        <li
            style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                background: '#2b3a55',
                borderRadius: 6,
                padding: '18px 22px',
                marginBottom: 10,
                fontSize: 20,
                color: '#f1f5f9'
            }}
        >
            <span
                aria-hidden
                style={{
                    width: 26, height: 26, borderRadius: '50%', border: '2px solid #60a5fa',
                    color: '#60a5fa', display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 15, fontWeight: 700, flex: 'none'
                }}
            >
                i
            </span>
            <span style={{ flex: 1 }}>{line.trouble.description}</span>
            <span style={{ background: '#f97316', color: '#fff', borderRadius: 4, padding: '2px 10px', fontSize: 18, fontWeight: 700 }}>
                {line.totalCount}
            </span>
        </li>
    );
}

export function InspectionItemList({ items }: { items: readonly TroubleLine[] }) {
    if (items.length === 0) return null;
    return (
        <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {/* 리포트의 id 는 겹칠 수 있다 (전부 0 으로 오기도 한다) — 순서를 키로 쓴다. */}
            {items.map((line, index) => <InspectionItem key={index} line={line} />)}
        </ul>
    );
}
