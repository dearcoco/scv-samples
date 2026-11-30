// 세션 토큰 발급 — 파트너 API 키로 에디터 호스트의 `/api/auth.token` 을 부른다.
//
// 주의: 이 데모는 브라우저에서 secret key 로 토큰을 직접 받는다. 로컬에서 돌려 보는 데모라서 그렇다.
// 실제 서비스에서는 secret key 를 브라우저에 두지 않는다 — 자기 서버가 이 요청을 보내고, 받은 토큰만 페이지에 내려준다.
import { EDITOR_ORIGIN } from './sdk/loadSdk.js';

export interface TokenRequest {
    publicKey: string;
    secretKey: string;
    /** 파트너 사이트의 고객 식별자. 생략하면 비회원이다. */
    customerUid?: string;
}

export interface TokenResponse {
    token: string;
    /** 만료 시각 (epoch ms). */
    expiresAt: number;
}

export async function requestToken(body: TokenRequest): Promise<TokenResponse> {
    const res = await fetch(`${EDITOR_ORIGIN}/api/auth.token`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error(`token request failed: ${res.status}`);
    const data = (await res.json()) as Partial<TokenResponse>;
    if (typeof data.token !== 'string' || typeof data.expiresAt !== 'number') {
        throw new Error('token response has an unexpected shape');
    }
    return { token: data.token, expiresAt: data.expiresAt };
}
