import './index.css';
import { useEffect, useState, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { BlankEditorPage } from './pages/BlankEditorPage.js';
import { HlEditor1Page } from './pages/hl-editor-1/HlEditor1Page.js';
import { PdfTransformPage } from './pages/pdf-transform/PdfTransformPage.js';

/** 예제 목록 — `#/<route>` 로 연다. 예제를 더할 때 여기에 한 줄을 더한다. */
const SAMPLES: readonly { route: string; title: string; description: string; render: () => ReactElement }[] = [
    {
        route: 'blank',
        title: 'blank editor',
        description: 'scv-base-editor 를 빈 문서로 띄우는 가장 작은 예제',
        render: () => <BlankEditorPage />,
    },
    {
        route: 'blank',
        title: 'blank editor',
        description: 'scv-base-editor 를 빈 문서로 띄우는 가장 작은 예제',
        render: () => <BlankEditorPage />,
    },    
    {
        route: 'pdf-transform',
        title: 'pdf transform',
        description: 'PDF 점검 결과(CheckLine)를 받아, 원본 PDF 의 쪽을 주문 크기의 문서에 앉혀 고치고 저장 · PDF 생성까지 하는 예제',
        render: () => <PdfTransformPage />,
    },
    {
        route: 'hl-editor-1',
        title: '검수용 에디터 1',
        description: 'scv-base-editor 의 명령 · 이벤트를 거의 전부 눌러 볼 수 있는 화면 — 툴바 · 자산 사이드바 · 속성 패널 · 스프레드 목록을 호스트가 그린다',
        render: () => <HlEditor1Page />,
    },
];

// 해시 라우팅: `#/` 목록, `#/<route>` 예제 (라우터 의존성 없이).
function useHashRoute(): string {
    const read = () => window.location.hash.replace(/^#\/?/, '');
    const [route, setRoute] = useState(read);
    useEffect(() => {
        const onChange = () => setRoute(read());
        window.addEventListener('hashchange', onChange);
        return () => window.removeEventListener('hashchange', onChange);
    }, []);
    return route;
}

function App() {
    const route = useHashRoute();
    if (!route) {
        return (
            <div>
                <h1>scv samples</h1>
                <p>scv4-sdk 만으로 에디터를 띄우는 예제입니다.</p>
                <ul>
                    {SAMPLES.map((s) => (
                        <li key={s.route} className="mb-2">
                            <a href={`#/${s.route}`}><strong>{s.title}</strong></a>
                            {' — '}{s.description}
                        </li>
                    ))}
                </ul>
            </div>
        );
    }
    const sample = SAMPLES.find((s) => s.route === route);
    if (!sample) {
        return (
            <div>
                <p style={{ color: 'red' }}>unknown sample: {route}</p>
                <a href="#/">← 목록</a>
            </div>
        );
    }
    // key 로 예제를 바꿀 때 페이지 상태(iframe 포함)를 새로 만든다.
    return <div key={sample.route}>{sample.render()}</div>;
}

const rootEl = document.getElementById('root');
if (!rootEl) throw new Error('#root not found');
createRoot(rootEl).render(<App />);
