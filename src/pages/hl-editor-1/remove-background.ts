// 이미지 배경 제거 — 선택된 이미지를 외부 API 로 가공해 그 자리에 다시 넣는다.
//
//   selection.getImage      선택된 이미지의 원본을 받는다
//   (외부 API)              배경을 지운 PNG 를 받는다 — 여기서는 NexPrint AI 의 /v1/rembg
//   myImage.upload          결과를 내 이미지로 올린다
//   selection.replaceImage  선택된 이미지를 올린 이미지로 바꾼다 (자리 · 크기 · 각도는 그대로, undo 한 번)
//
// 에디터가 하는 일은 "원본을 내주고, 바꿔 주는 것" 뿐이다. 가공은 페이지의 몫이라 다른 API 로 바꿔도 흐름은 같다.
//
// 주의: 이 데모는 API 키를 브라우저에 둔다 (VITE_ 변수는 번들에 들어간다). 로컬에서 돌려 보는 데모라서 그렇다.
// 실제 서비스에서는 자기 서버가 이 API 를 부른다. 브라우저에서 직접 부르려면 페이지의 출처가 API 쪽에 등록돼 있어야 한다 (CORS).
import type { EmbedClient, ScvBaseEditorAsset } from '../../sdk/loadSdk.js';

type Embed = EmbedClient<'scv-base-editor'>;

const API_URL = ((import.meta.env.VITE_NEXPRINT_API_URL as string | undefined) ?? '').replace(/\/+$/, '');
const API_KEY = (import.meta.env.VITE_NEXPRINT_API_KEY as string | undefined) ?? '';

/** API 주소와 키가 둘 다 있을 때만 버튼을 보인다. */
export const REMOVE_BACKGROUND_AVAILABLE = API_URL !== '' && API_KEY !== '';

export type RemoveBackgroundStep = 'download' | 'remove' | 'upload' | 'replace';

export const REMOVE_BACKGROUND_STEP_LABEL: Record<RemoveBackgroundStep, string> = {
    download: '원본 이미지를 받는 중…',
    remove: '배경을 지우는 중…',
    upload: '내 이미지로 올리는 중…',
    replace: '이미지를 바꾸는 중…',
};

/** Blob → base64 (data URL 의 머리말은 뗀다). */
function toBase64(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result).replace(/^data:[^,]*,/, ''));
        reader.onerror = () => reject(new Error('failed to read the image'));
        reader.readAsDataURL(blob);
    });
}

function fromBase64(base64: string, type: string): Blob {
    const binary = atob(base64.replace(/^data:[^,]*,/, ''));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return new Blob([bytes], { type });
}

/** 배경을 지운 PNG 를 받는다. 요청 · 응답 모두 base64 를 실은 JSON 이고, 끝날 때까지 기다린다 (길면 수십 초). */
async function requestRemoveBackground(image: Blob): Promise<Blob> {
    const res = await fetch(`${API_URL}/v1/rembg`, {
        method: 'POST',
        headers: { 'X-Api-Key': API_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: await toBase64(image) }),
    });
    if (!res.ok) {
        const detail = await res.json().then((body: { detail?: unknown }) => body.detail, () => undefined);
        throw new Error(`rembg failed: ${res.status}${typeof detail === 'string' ? ` ${detail}` : ''}`);
    }
    const data = (await res.json()) as { image?: unknown };
    if (typeof data.image !== 'string' || data.image === '') throw new Error('rembg response has no image');
    return fromBase64(data.image, 'image/png');
}

/**
 * 선택된 이미지의 배경을 지운다. 선택이 이미지 도형 하나일 때만 된다 (아니면 에디터가 wrong-selection 으로 거절한다).
 * 도는 동안 선택이 바뀌면 안 된다 — 부르는 쪽이 캔버스를 가려 둔다.
 * @returns 새로 올린 내 이미지
 */
export async function removeBackground(embed: Embed, onStep: (step: RemoveBackgroundStep) => void): Promise<ScvBaseEditorAsset> {
    onStep('download');
    const original = await embed.command('selection.getImage');

    onStep('remove');
    const png = await requestRemoveBackground(original.blob);

    onStep('upload');
    const file = new File([png], `bg-removed-${Date.now()}.png`, { type: 'image/png' });
    const asset = await embed.command('myImage.upload', { file });

    onStep('replace');
    await embed.command('selection.replaceImage', { id: asset.id });
    return asset;
}
