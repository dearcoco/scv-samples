// Templar(PDF 자동 점검)가 주는 값의 타입 — 이 예제가 읽는 필드만 적는다. 실제 응답에는 필드가 더 있다.
// SDK 에는 없는 타입이다. 점검 결과를 어디서 어떻게 받는지는 파트너 사이트의 일이기 때문이다.

/** 점검 항목(CheckLine)의 상태 — 이 예제가 가려 쓰는 값만. 음수는 오류, 501 이 전체 완료. */
export const TemplarStatus = {
    /** 사이즈 에러 */
    SizeError: -300,
    /** 건수 에러 */
    CountError: -260,
    /** 전체 완료 */
    LastUploaded: 501,
} as const;
/** 위 표에 없는 값도 온다 — 숫자로 받는다. */
export type TemplarStatus = number;

/** 점검 항목 — `GET <templar>/api/v2/file-check/{id}`. 주문 내용과 점검 상태가 들어 있다. 길이는 mm. */
export interface CheckLine {
    id: number;
    status: TemplarStatus;
    /** 점검 결과(PdfCheckResult) JSON 의 주소. 점검이 끝나지 않았으면 null. */
    reportUrl: string | null;
    title: string | null;
    siteOrderNumber: string | null;
    /** 재단 크기 */
    sizeWidth: number;
    sizeHeight: number;
    /** 재단 여백 (한쪽) */
    sizeCut: number;
    /** 앞면 · 뒷면의 도수. 뒷면이 0 이면 단면. */
    colorFront: number;
    colorBack: number;
    caseCount: number;
    pageCount: number;
}

export interface PageSizeInfo {
    /** 1부터 */
    pageNumber: number;
    /** mm */
    width: number;
    height: number;
    /** 도 */
    angle: number;
}

export interface TroubleLine {
    id: number;
    trouble: { code: string; description: string; canFix: boolean };
    totalCount: number;
}

/** 점검 결과 — CheckLine.reportUrl 의 JSON. */
export interface PdfCheckResult {
    /** 썸네일 주소의 폴더 — `<썸네일 호스트>/<keyPrefix>/<파일 이름>`. */
    keyPrefix: string;
    /** 교정 전 PDF 의 썸네일 파일 이름들. */
    originThumbFileNames: string[];
    /** 교정 후 PDF 의 썸네일 파일 이름들 — `<guid>-001.jpg`(큰 것) · `<guid>-001-s.jpg`(작은 것). 쪽 순서가 아니다. */
    thumbFileNames: string[];
    /** 교정 후 PDF 의 주소. */
    lastUrl: string;
    docInfo: { pageCount: number; pageSizeInfos: PageSizeInfo[] };
    troubleLines: TroubleLine[];
}

/** 주문 내용 — 에디터의 문서를 이 크기 · 건수로 만든다. 길이는 mm. */
export interface PrintOrderInfo {
    orderNumber: string;
    title: string;
    /** 편집 크기 = 재단 크기 + 재단 여백 × 2 */
    editWidth: number;
    editHeight: number;
    /** 재단 크기 */
    cropWidth: number;
    cropHeight: number;
    /** 재단 여백 (한쪽) */
    cutMargin: number;
    caseCount: number;
    isDoubleSided: boolean;
}
