/** 현재 페이지의 큰 썸네일. zoom 1 = 패널 폭 기준 맞춤. */
export function PageView({ src, zoom }: { src: string | undefined; zoom: number }) {
    return (
        <div style={{ flex: 1, overflow: 'auto', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: 32 }}>
            {src ? (
                <img
                    src={src}
                    alt=""
                    // 에디터(엔진)가 같은 URL 을 crossOrigin 으로 다시 읽는다 — 호스트가 먼저 CORS 없이 캐시에 넣으면
                    // 그 캐시 응답이 재사용돼 엔진 쪽 로딩이 실패한다. 호스트 프리뷰도 crossOrigin 으로 받아야 한다.
                    crossOrigin="anonymous"
                    style={{
                        width: `${Math.round(zoom * 70)}%`,
                        maxWidth: 'none',
                        height: 'auto',
                        boxShadow: '0 2px 10px rgba(0,0,0,0.25)',
                        background: '#fff',
                        marginTop: zoom <= 1 ? '10vh' : 0
                    }}
                />
            ) : (
                <p style={{ color: '#64748b' }}>썸네일이 없습니다.</p>
            )}
        </div>
    );
}
