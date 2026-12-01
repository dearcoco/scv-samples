// 점검 항목(CheckLine)을 받아 점검 결과(PdfCheckResult)와 주문 내용(PrintOrderInfo)을 만든다. 화면이 쓰는 순수 헬퍼도 여기 있다.
// 실제 파트너 사이트라면 이 값들을 자기 서버에서 받는다 — 이 예제는 Templar 를 브라우저에서 바로 부른다.
import type { ScvBaseEditorParams, ScvBaseEditorPdfPage } from '../../sdk/loadSdk.js';
import { TemplarStatus, type CheckLine, type PageSizeInfo, type PdfCheckResult, type PrintOrderInfo } from './types.js';

/** 교정전(originThumbFileNames) | 교정후(thumbFileNames) */
export type ThumbMode = 'before' | 'after';

/** Templar API 의 출처. */
export const TEMPLAR_ORIGIN = new URL(
    (import.meta.env.VITE_SCV_TEMPLAR_ORIGIN as string | undefined) ?? 'https://www.ondtp.com',
).origin;
/** 썸네일 호스트 (점검 결과의 파일 호스트는 jpg 를 내주지 않는다). */
export const THUMB_BASE_URL = (
    (import.meta.env.VITE_SCV_TEMPLAR_THUMB_URL as string | undefined) ?? 'https://templar-thumb.ondtp.com'
).replace(/\/+$/, '');

async function getJson<T>(url: string, what: string, signal?: AbortSignal): Promise<T> {
    const res = await fetch(url, { signal });
    if (!res.ok) throw new Error(`${what} 를 받지 못했습니다: ${res.status}`);
    return (await res.json()) as T;
}

export function fetchCheckLine(id: string, signal?: AbortSignal): Promise<CheckLine> {
    return getJson<CheckLine>(`${TEMPLAR_ORIGIN}/api/v2/file-check/${encodeURIComponent(id)}`, 'CheckLine', signal);
}

export function fetchReport(checkLine: CheckLine, signal?: AbortSignal): Promise<PdfCheckResult> {
    if (!checkLine.reportUrl) throw new Error(`점검 결과가 아직 없습니다 (status ${checkLine.status})`);
    return getJson<PdfCheckResult>(checkLine.reportUrl, '점검 결과', signal);
}

/**
 * 양면인지 — 뒷면에 색이 있고 한 건이 두 쪽 이상일 때.
 * CheckLine.pageCount 는 "한 건의 쪽수"다 (2건짜리 양면 주문에서도 2 로 온다).
 */
export function isDoubleSided(checkLine: CheckLine): boolean {
    return checkLine.colorBack > 0 && checkLine.pageCount > 1;
}

export function toPrintOrderInfo(checkLine: CheckLine): PrintOrderInfo {
    const cut = checkLine.sizeCut;
    return {
        orderNumber: checkLine.siteOrderNumber ?? '',
        title: (checkLine.title ?? '').trim() || `CheckLine ${checkLine.id}`,
        editWidth: checkLine.sizeWidth + cut * 2,
        editHeight: checkLine.sizeHeight + cut * 2,
        cropWidth: checkLine.sizeWidth,
        cropHeight: checkLine.sizeHeight,
        cutMargin: cut,
        caseCount: Math.max(1, checkLine.caseCount),
        isDoubleSided: isDoubleSided(checkLine),
    };
}

/** 이슈카드는 사이즈 에러 / 건수 에러일 때만 뜬다. */
export function isIssueCardError(lastError: TemplarStatus): boolean {
    return lastError === TemplarStatus.SizeError || lastError === TemplarStatus.CountError;
}

// `<key>-001.jpg` = large, `<key>-001-s.jpg` = small. 배열 순서는 페이지 순이 아니다.
const THUMB_RE = /-(\d{3})(-s)?\.jpg$/i;

export function thumbUrl(
    report: PdfCheckResult,
    mode: ThumbMode,
    pageNumber: number,
    size: 'large' | 'small',
): string | undefined {
    const names = mode === 'before' ? report.originThumbFileNames : report.thumbFileNames;
    for (const name of names) {
        const m = THUMB_RE.exec(name);
        if (!m) continue;
        if (Number(m[1]) !== pageNumber) continue;
        const isSmall = m[2] !== undefined;
        if (isSmall === (size === 'small')) return `${THUMB_BASE_URL}/${report.keyPrefix}/${name}`;
    }
    return undefined;
}

export function sortedPages(report: PdfCheckResult): PageSizeInfo[] {
    return [...report.docInfo.pageSizeInfos].sort((a, b) => a.pageNumber - b.pageNumber);
}

/** `1앞-116.8×80.8` — 양면이면 건번호+앞/뒤, 단면이면 페이지 번호. 크기는 mm 소수 1자리. */
export function pageLabel(page: PageSizeInfo, order: PrintOrderInfo): string {
    const n = page.pageNumber;
    const caseNo = order.isDoubleSided ? Math.ceil(n / 2) : n;
    const side = order.isDoubleSided ? (n % 2 === 1 ? '앞' : '뒤') : '';
    return `${caseNo}${side}-${page.width.toFixed(1)}×${page.height.toFixed(1)}`;
}

/** 편집 사이즈(editWidth×editHeight)와 0.5mm 이상 다르면 사이즈 불일치. */
export function isSizeMismatch(page: PageSizeInfo, order: PrintOrderInfo, tolMm = 0.5): boolean {
    return Math.abs(page.width - order.editWidth) > tolMm || Math.abs(page.height - order.editHeight) > tolMm;
}

// ---- 에디터에 넘기는 값 ----

/** 스프레드 수 — 건수 × 면수. */
export function spreadCountFor(order: PrintOrderInfo): number {
    return order.isDoubleSided ? order.caseCount * 2 : order.caseCount;
}

/**
 * 주문 내용으로 만드는 빈 문서 (`params.newDocument`). 안전 여백은 재단 여백의 두 배로 둔다.
 * `saveTemplateId` 는 저장할 때 프로젝트가 가리킬 템플릿이다 — 템플릿의 내용은 열지 않는다.
 */
export function toNewDocument(order: PrintOrderInfo, saveTemplateId: string | undefined): NonNullable<ScvBaseEditorParams['newDocument']> {
    const cut = order.cutMargin;
    const safe = cut * 2;
    return {
        size: {
            pageWidth: order.editWidth,
            pageHeight: order.editHeight,
            productWidth: order.cropWidth,
            productHeight: order.cropHeight,
            pageMarginTop: cut, pageMarginLeft: cut, pageMarginRight: cut, pageMarginBottom: cut, pageMarginRound: cut,
            safeMarginTop: safe, safeMarginLeft: safe, safeMarginRight: safe, safeMarginBottom: safe, safeMarginRound: cut,
        },
        spreadCount: spreadCountFor(order),
        caseCount: order.caseCount,
        pagePerCase: order.isDoubleSided ? 2 : 1,
        ...(saveTemplateId ? { saveTemplateId } : {}),
    };
}

/**
 * 점검 결과 → 스프레드에 앉힐 쪽들 (`pdfPage.place` 의 page), 쪽 번호 오름차순.
 * 원본은 교정 후 PDF(lastUrl)이고, 그림은 교정 후 썸네일이다. 썸네일이 없는 쪽이 있으면 throw.
 */
export function toPdfPages(report: PdfCheckResult): ScvBaseEditorPdfPage[] {
    return sortedPages(report).map((p) => {
        const large = thumbUrl(report, 'after', p.pageNumber, 'large');
        const small = thumbUrl(report, 'after', p.pageNumber, 'small');
        if (!large) throw new Error(`${p.pageNumber}쪽의 썸네일이 없습니다`);
        return {
            pageNumber: p.pageNumber,
            width: p.width,
            height: p.height,
            angle: p.angle,
            pdfUrl: report.lastUrl,
            pageCount: report.docInfo.pageCount,
            thumbUrl: large,
            ...(small ? { smallThumbUrl: small } : {}),
        };
    });
}
