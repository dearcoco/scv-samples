// scv4 임베딩 SDK 타입 선언 — scv4-sdk.js 와 짝이다. 이 파일 하나로 자기완결(다른 패키지 불필요).
// <script> 로 실었으면 전역 `Scv4Embed` 로 쓴다: Scv4Embed.createEmbed({ ... }).
// 타입만 쓸 때: import type { EmbedClient } from './scv4-sdk';
export interface EmbedUserInfo {
	id: string;
	displayName?: string;
}
export interface EmbedEditorConfig {
	presetId: string;
	locale?: string;
	/** 에디터(프리셋)별 init 파라미터 — 프로토콜은 통과만 시키고 프리셋이 자기 스키마로 검증한다. */
	params?: unknown;
}
export interface EmbedSessionInit {
	jwt: string;
	user: EmbedUserInfo;
	editor: EmbedEditorConfig;
}
/** client:event payload — iframe 이 요청 없이 알리는 일. `name` 은 프리셋이 정의한다. */
export interface EmbedEvent {
	name: string;
	data?: unknown;
}
/** 명령 표 M 의 kind K 를 부를 때의 인자 튜플 — args 가 undefined 를 허용하면 생략 가능. */
export type EmbedCommandArgs<M, K extends keyof M> = M[K] extends {
	args: infer A;
} ? undefined extends A ? [
	args?: A
] : [
	args: A
] : never;
/** 명령 표 M 의 kind K 의 결과 타입. */
export type EmbedCommandResult<M, K extends keyof M> = M[K] extends {
	result: infer R;
} ? R : never;
export declare const TEMPLATE_EDITOR_PRESET_ID: "template-editor";
export interface TemplateEditorPageSize {
	pageWidth: number;
	pageHeight: number;
	productWidth: number;
	productHeight: number;
	pageMarginTop: number;
	pageMarginLeft: number;
	pageMarginRight: number;
	pageMarginBottom: number;
	pageMarginRound?: number;
	safeMarginTop?: number;
	safeMarginLeft?: number;
	safeMarginRight?: number;
	safeMarginBottom?: number;
	safeMarginRound?: number;
}
export interface TemplateEditorDocumentSettings {
	showDiecutEdit?: boolean;
	/** 엔진 AddedworkKind 문자열 — 프로토콜을 엔진 상수에 묶지 않으려고 string[]. */
	allowAddedworks?: string[];
	defaultFitKind?: "FitToWindow" | "FitToVert" | "FitToHorz" | "FitToViewCut";
	clipLayerOpacity?: boolean;
}
export interface TemplateEditorConfig {
	api2Endpoint?: string;
	token?: string;
	partnerId?: string;
	partnerName?: string;
	merchantId?: string;
	/**
	 * 화면 문구의 언어 — ko · en · ja. `ja-JP` 처럼 지역 코드가 붙어도 된다.
	 * 생략하거나 비우면 ko, 그 밖의 언어는 en 으로 나온다. 에디터를 시작한 뒤에는 바꾸지 않는다.
	 */
	lang?: string;
	customerUid?: string;
	title?: string;
	isStaff?: boolean;
	hideToolbar?: boolean;
	hideSpread?: boolean;
	hideCutInfo?: boolean;
	hideSidebar?: boolean;
	hideSpeedActions?: boolean;
	showInfoToast?: boolean;
	showSideSpread?: boolean;
	canChangePage?: boolean;
	canEditPage?: boolean;
	hideTemplateTab?: boolean;
	hidePhotoTab?: boolean;
	hideElementTab?: boolean;
	hideLogoTab?: boolean;
	hideTextTab?: boolean;
	hideQrcodeTab?: boolean;
	hideBgTab?: boolean;
	hideMyImageTab?: boolean;
	hideMyDesignTab?: boolean;
	hideDataTab?: boolean;
}
/** 템플릿으로 프로젝트를 만들 때의 옵션 (editor-ui CreateProjectOption 복제) — 미지정 항목은 템플릿 레코드 기준. */
export interface TemplateEditorCreateProjectOption {
	pageSize?: TemplateEditorPageSize;
	caseCount?: number;
	pagePerCase?: number;
	/** 모든 페이지를 1건으로 (pagePerCase = 페이지 수, caseCount = 1) — caseCount/pagePerCase 무시. */
	ignoreCaseCount?: boolean;
}
export interface TemplateEditorParams {
	/** 이 프로젝트를 연다 — 오픈류 중 최우선 (templateId/templateFileUrl/newDocumentSize 무시). 1.1 추가. */
	projectId?: string;
	templateId?: string;
	/** templateId 로 프로젝트를 만들 때의 옵션. 1.1 추가. */
	createProjectOption?: TemplateEditorCreateProjectOption;
	templateFileUrl?: string;
	newDocumentSize?: TemplateEditorPageSize;
	documentSettings?: TemplateEditorDocumentSettings;
	config?: TemplateEditorConfig;
	options?: {
		menu?: boolean;
	};
	/** host:save 가 부를 저장 트랙 — 'asset' 이면 도형 1개짜리 자산(클립아트/로고/텍스트) 저장. 기본 'template'. */
	saveKind?: "template" | "asset";
}
/** 스프레드 썸네일. */
export interface TemplateEditorThumbnail {
	page: number;
	imgUrl: string;
}
/** 열린 문서 정보 (editor-ui DocumentLoadedData 복제 — 구 SDK DOCUMENT_LOADED 의 data). 길이 단위는 mm. */
export interface TemplateEditorDocumentInfo {
	projectId: string | null;
	templateId: string | null;
	title: string | null;
	pageCount: number;
	caseCount: number;
	pagePerCase: number;
	productWidth: number;
	productHeight: number;
	pageWidth: number;
	pageHeight: number;
	pageMarginTop: number;
	pageMarginLeft: number;
	pageMarginBottom: number;
	pageMarginRight: number;
	pageMarginRound: number;
	safeMarginTop?: number;
	safeMarginLeft?: number;
	safeMarginBottom?: number;
	safeMarginRight?: number;
	safeMarginRound?: number;
	thumbnails: TemplateEditorThumbnail[];
}
export interface TemplateEditorObjectDiecutOption {
	width: number;
	height: number;
	offset: number;
	/** 'free' 또는 기성 칼선 종류. */
	kind: string;
}
export interface TemplateEditorAddedwork {
	/** 엔진 AddedworkKind 문자열. */
	addedworkKind: string;
	left: number;
	top: number;
	width: number;
	height: number;
	page: number;
}
export interface TemplateEditorSavedThumbnail {
	id?: string;
	name: string;
	width: number;
	height: number;
	contentType: string;
	fileSize: number;
	fileKey: string;
	keyPrefix: string;
	fullKey?: string;
	url: string;
}
/** project.save 결과 (editor-ui SaveProjectResultData 복제 — 구 SDK SAVE_PROJECT_COMPLETED 의 data). */
export interface TemplateEditorSaveProjectResult {
	projectId: string;
	templateId: string;
	mainProductId: string;
	subProductId: string;
	title: string;
	pageCount: number;
	caseCount: number;
	pagePerCase: number;
	isNew: boolean;
	documentDiecutCount: number;
	objectDiecutCount: number;
	objectDiecutOptions: TemplateEditorObjectDiecutOption[];
	addedworkOptions: TemplateEditorAddedwork[];
	productWidth: number;
	productHeight: number;
	pageWidth: number;
	pageHeight: number;
	pageMarginTop: number;
	pageMarginLeft: number;
	pageMarginBottom: number;
	pageMarginRight: number;
	pageMarginRound: number;
	safeMarginTop: number;
	safeMarginLeft: number;
	safeMarginBottom: number;
	safeMarginRight: number;
	safeMarginRound: number;
	thumbnails: TemplateEditorSavedThumbnail[];
}
export interface TemplateEditorFileInfo {
	id?: string | null;
	name: string;
	size: number;
	contentType: string;
	keyPrefix: string;
	fileKey: string;
}
/** template.save / dataTemplate.save 결과 (editor-ui SaveTemplateResultData 복제 — 구 SDK SAVE_TEMPLATE_COMPLETED 의 data). */
export interface TemplateEditorSaveTemplateResult {
	templateId?: string;
	isDataTemplate: boolean;
	pageCount: number;
	pagePerCase: number;
	caseCount: number;
	/** 원본 그대로 `templateId != null` (이름과 의미가 뒤집혀 보이지만 구 SDK 와 같은 값). */
	isNew: boolean;
	documentDiecutCount: number;
	productWidth: number;
	productHeight: number;
	pageWidth: number;
	pageHeight: number;
	pageMarginTop: number;
	pageMarginLeft: number;
	pageMarginBottom: number;
	pageMarginRight: number;
	pageMarginRound: number;
	safeMarginTop: number;
	safeMarginLeft: number;
	safeMarginBottom: number;
	safeMarginRight: number;
	safeMarginRound: number;
	aiFileInfo?: TemplateEditorFileInfo;
	templateFileInfo: TemplateEditorFileInfo;
	thumbnails: TemplateEditorSavedThumbnail[];
	addedworkOptions: TemplateEditorAddedwork[];
}
/** asset.save 결과 (editor-ui SaveAssetResultData 복제) — 도형 1개짜리 자산(클립아트/로고/텍스트). 크기는 mm. */
export interface TemplateEditorSaveAssetResult {
	width: number;
	height: number;
	jsonFileInfo: TemplateEditorFileInfo;
	aiFileInfo?: TemplateEditorFileInfo;
	thumbnail: TemplateEditorSavedThumbnail;
}
export interface TemplateEditorFieldBase {
	id: string;
	key: string;
	/** 엔진 FieldKind — 0 텍스트, 1 QR(바코드), 2 이미지. */
	kind: 0 | 1 | 2;
	pageIdx: number;
	seq: number;
	/** 스프레드 좌표의 바운드 (pt). */
	bounds?: {
		x: number;
		y: number;
		w: number;
		h: number;
	};
	alias?: string;
	label?: string;
}
export interface TemplateEditorTextField extends TemplateEditorFieldBase {
	text: string;
	idxStart: number;
	idxEnd: number;
	omitPrefixOnEmpty: boolean;
	omitPostfixOnEmpty: boolean;
	isPartial: boolean;
}
export interface TemplateEditorQrField extends TemplateEditorFieldBase {
	code: string;
}
export interface TemplateEditorImageField extends TemplateEditorFieldBase {
	url: string;
	strechMode?: boolean;
	noFrame?: boolean;
}
/** key → 그 key 를 쓰는 텍스트 필드 조각들 (한 key 가 여러 도형·구간에 걸칠 수 있다). */
export type TemplateEditorTextFieldRecord = Record<string, TemplateEditorTextField[]>;
export type TemplateEditorQrFieldRecord = Record<string, TemplateEditorQrField>;
export type TemplateEditorImageFieldRecord = Record<string, TemplateEditorImageField>;
export interface TemplateEditorFields {
	text: TemplateEditorTextFieldRecord;
	qr: TemplateEditorQrFieldRecord;
	image: TemplateEditorImageFieldRecord;
}
/** 필드 값 변경 결과 — 그 종류의 필드 전체와 다시 그린 스프레드 썸네일. */
export interface TemplateEditorFieldChange<F> {
	fields: F;
	thumbnails: TemplateEditorThumbnail[];
}
/** 데이터 프로젝트 자동채움 컬럼 — key 는 필드 key, data 는 건별 값(건수 = data 길이). */
export interface TemplateEditorDataColumn {
	key: string;
	data: string[];
}
/**
 * template-editor 명령 표 — kind → { args, result }. 구 SDK(ScvSDK2) 명령의 대응이다.
 * 실패는 Result 가 아니라 client:error(command-failed)로 온다.
 *
 *  - 문서 열기(에디터를 다시 띄운다): project.create / project.open / template.open / document.new /
 *    dataTemplate.open / dataProject.create — 열기까지 끝나면 문서 정보로 응답.
 *  - 저장: project.save / project.saveAsAdmin / template.save / asset.save / dataTemplate.save
 *  - 데이터 필드: fields.* — 텍스트 필드는 key 로, QR·이미지 필드의 이름 변경·삭제는 필드 id 로 지목한다(구 SDK 와 같다).
 */
export interface TemplateEditorCommands {
	/** 지금 열린 문서 정보. 문서 열기가 실패한 상태면 command-failed. */
	"document.get": {
		args: undefined;
		result: TemplateEditorDocumentInfo;
	};
	/** 템플릿으로 새 프로젝트를 만들어 연다 (에디터를 다시 띄운다). 열기까지 끝나면 문서 정보로 응답. */
	"project.create": {
		args: {
			templateId: string;
			option?: TemplateEditorCreateProjectOption;
		};
		result: TemplateEditorDocumentInfo;
	};
	/** 저장된 프로젝트를 연다 (에디터를 다시 띄운다). */
	"project.open": {
		args: {
			projectId: string;
		};
		result: TemplateEditorDocumentInfo;
	};
	/** 프로젝트 저장. saveAs 가 true 면 항상 새 프로젝트로 저장한다 (기본 false). */
	"project.save": {
		args: {
			title: string;
			saveAs?: boolean;
		};
		result: TemplateEditorSaveProjectResult;
	};
	/**
	 * 마지막 저장본으로 PDF 를 만들고 URL 을 돌려준다 — 창은 열지 않는다(호스트가 연다). projectId 를 생략하면
	 * 지금 열린 프로젝트. 저장한 적이 없으면 command-failed.
	 */
	"pdf.download": {
		args: {
			projectId?: string;
		} | undefined;
		result: {
			pdfUrl: string;
		};
	};
	/** 전 스프레드 인쇄 미리보기 창을 연다 (iframe 이 연다 — 브라우저가 팝업으로 막을 수 있다). */
	"print.preview": {
		args: undefined;
		result: undefined;
	};
	/** presigned URL 의 템플릿 파일을 연다 (구 SDK openTemplate). 레코드 없는 열기라 저장하면 새 템플릿 id 가 발급된다. */
	"template.open": {
		args: {
			templateFileUrl: string;
			documentSettings?: TemplateEditorDocumentSettings;
		};
		result: TemplateEditorDocumentInfo;
	};
	/** mm 크기로 1스프레드 빈 문서를 만든다 (구 SDK newDocument). */
	"document.new": {
		args: {
			size: TemplateEditorPageSize;
			documentSettings?: TemplateEditorDocumentSettings;
		};
		result: TemplateEditorDocumentInfo;
	};
	/** 데이터 템플릿을 필드 편집용으로 연다 (구 SDK openDataTemplate). */
	"dataTemplate.open": {
		args: {
			templateId: string;
		};
		result: TemplateEditorDocumentInfo;
	};
	/** 데이터 템플릿을 컬럼 값으로 자동채움해 프로젝트로 연다 — 건수만큼 스프레드가 만들어진다 (구 SDK createDataProject). */
	"dataProject.create": {
		args: {
			templateId: string;
			columns: TemplateEditorDataColumn[];
		};
		result: TemplateEditorDocumentInfo;
	};
	/** 항상 새 프로젝트로, 관리자 파트너·고객 소유로 저장한다 (구 SDK saveAsAdminProject). 관리자 세션 전용 — 파트너 토큰이면 서버가 거절한다. */
	"project.saveAsAdmin": {
		args: {
			title: string;
		};
		result: TemplateEditorSaveProjectResult;
	};
	/** 지금 문서를 템플릿 파일로 저장한다 (구 SDK saveTemplate). 레코드 반영은 호스트 몫 — 결과의 파일 정보로 제출한다. */
	"template.save": {
		args: undefined;
		result: TemplateEditorSaveTemplateResult;
	};
	/** 지금 문서(도형 1개)를 자산 파일로 저장한다 (구 SDK saveAsset). */
	"asset.save": {
		args: undefined;
		result: TemplateEditorSaveAssetResult;
	};
	/** 데이터 템플릿 저장 — 파일 저장 뒤 템플릿 레코드까지 갱신한다 (구 SDK saveDataTemplate). */
	"dataTemplate.save": {
		args: undefined;
		result: TemplateEditorSaveTemplateResult;
	};
	/** 텍스트·QR·이미지 필드 전체 (구 SDK getDataFields / getQrFields / getImageFields 를 한 번에). */
	"fields.get": {
		args: undefined;
		result: TemplateEditorFields;
	};
	/** 텍스트 필드 값 변경 (key 로 지목). */
	"fields.setText": {
		args: {
			key: string;
			text: string;
		};
		result: TemplateEditorFieldChange<TemplateEditorTextFieldRecord>;
	};
	"fields.setQr": {
		args: {
			key: string;
			code: string;
		};
		result: TemplateEditorFieldChange<TemplateEditorQrFieldRecord>;
	};
	"fields.setImage": {
		args: {
			key: string;
			url: string;
		};
		result: TemplateEditorFieldChange<TemplateEditorImageFieldRecord>;
	};
	/** 텍스트 필드 key 변경. */
	"fields.renameText": {
		args: {
			key: string;
			newKey: string;
		};
		result: TemplateEditorTextFieldRecord;
	};
	"fields.setTextLabel": {
		args: {
			key: string;
			label: string;
		};
		result: TemplateEditorTextFieldRecord;
	};
	/** 텍스트 필드 표시 순서 변경. */
	"fields.setTextOrder": {
		args: {
			seqs: {
				key: string;
				seq: number;
			}[];
		};
		result: TemplateEditorTextFieldRecord;
	};
	"fields.deleteText": {
		args: {
			key: string;
		};
		result: TemplateEditorTextFieldRecord;
	};
	/** QR 필드 key 변경 — 필드 **id** 로 지목한다. */
	"fields.renameQr": {
		args: {
			id: string;
			newKey: string;
		};
		result: TemplateEditorQrFieldRecord;
	};
	"fields.setQrLabel": {
		args: {
			id: string;
			label: string;
		};
		result: TemplateEditorQrFieldRecord;
	};
	/** 이미지 필드 key 변경 — 필드 **id** 로 지목한다. */
	"fields.renameImage": {
		args: {
			id: string;
			newKey: string;
		};
		result: TemplateEditorImageFieldRecord;
	};
	"fields.setImageLabel": {
		args: {
			id: string;
			label: string;
		};
		result: TemplateEditorImageFieldRecord;
	};
	"fields.deleteImage": {
		args: {
			id: string;
		};
		result: TemplateEditorImageFieldRecord;
	};
}
export type TemplateEditorCommandKind = keyof TemplateEditorCommands;
/** template-editor 이벤트 표 — name → data. */
export interface TemplateEditorEvents {
	/** 문서가 열릴 때마다 (첫 로드 + project.create / project.open 으로 다시 열 때). */
	"document.loaded": TemplateEditorDocumentInfo;
}
export declare const FIELD_EDITOR_PRESET_ID: "field-editor";
/** 데이터 템플릿(templateId) 또는 데이터 프로젝트(projectId)를 헤드리스로 연다 — 둘 중 하나 필수, 둘 다면 projectId 우선. */
export interface FieldEditorParams {
	templateId?: string;
	projectId?: string;
	/** template-editor 와 같은 주입값(endpoint/token/파트너 스코프). */
	config?: TemplateEditorConfig;
}
export interface FieldEditorFieldBase {
	id: string;
	key: string;
	label?: string;
	seq: number;
	pageIdx: number;
}
/** text 는 같은 key 의 조각 그룹을 대표 1행(fields[0])으로 싣는다. */
export interface FieldEditorTextField extends FieldEditorFieldBase {
	text: string;
}
export interface FieldEditorQrField extends FieldEditorFieldBase {
	code: string;
}
export interface FieldEditorImageField extends FieldEditorFieldBase {
	url: string;
}
export interface FieldEditorFieldsSnapshot {
	text: FieldEditorTextField[];
	qr: FieldEditorQrField[];
	image: FieldEditorImageField[];
}
export interface FieldEditorThumbnail {
	page: number;
	imgUrl: string;
}
export interface FieldEditorDocumentInfo {
	title: string | null;
	templateId: string | null;
	projectId: string | null;
	/** mm (소수 1자리 반올림). */
	productWidth: number;
	productHeight: number;
	pageCount: number;
	thumbnails: FieldEditorThumbnail[];
}
export type FieldEditorFieldKind = "text" | "qr" | "image";
/** 저장 트랙 — 'data-template': templates.update-files, 'project': 현재 프로젝트 갱신(없으면 생성),
 *  'project-new': 새 프로젝트, 'admin-project': 관리자 소유 테스트 프로젝트. */
export type FieldEditorSaveTarget = "data-template" | "project" | "project-new" | "admin-project";
/** field-editor 명령 표 — kind → { args, result }. */
export interface FieldEditorCommands {
	"document.get": {
		args: undefined;
		result: FieldEditorDocumentInfo;
	};
	"fields.get": {
		args: undefined;
		result: FieldEditorFieldsSnapshot;
	};
	"fields.setValue": {
		args: {
			fieldKind: FieldEditorFieldKind;
			id: string;
			value: string;
		};
		result: {
			fields: FieldEditorFieldsSnapshot;
			thumbnails: FieldEditorThumbnail[];
		};
	};
	"fields.rename": {
		args: {
			fieldKind: FieldEditorFieldKind;
			id: string;
			key?: string;
			label?: string;
		};
		result: FieldEditorFieldsSnapshot;
	};
	/** result — data-template: SaveTemplateResultData, project*: SaveProjectResultData (editor-ui 타입). */
	save: {
		args: {
			target: FieldEditorSaveTarget;
		};
		result: unknown;
	};
	/** PDF 생성/폴링 후 URL 만 돌려준다 — window.open 은 호스트 몫 (숨은 iframe 의 팝업은 차단된다). */
	"pdf.download": {
		args: undefined;
		result: {
			pdfUrl: string;
		};
	};
}
export type FieldEditorCommandKind = keyof FieldEditorCommands;
export type FieldEditorResultFor<K extends FieldEditorCommandKind> = FieldEditorCommands[K]["result"];
export declare const PDF_TRANSFORM_PRESET_ID: "pdf-transform";
/** 주문옵션. 길이 단위는 mm. */
export interface PdfTransformOrderInfo {
	orderNumber: string;
	title: string;
	/** 편집(재단 여백 포함) 크기. */
	editWidth: number;
	editHeight: number;
	/** 재단 크기. */
	cropWidth: number;
	cropHeight: number;
	/** 건수. 스프레드 수 = 건수 × (양면이면 2). */
	caseCount: number;
	isDoubleSided: boolean;
}
export interface PdfTransformPageSizeInfo {
	pageNumber: number;
	width: number;
	height: number;
	angle: number;
	[key: string]: unknown;
}
/** PDF 점검 리포트 (Templar PdfCheckResult) — 에디터가 읽는 필드만 적었다. 리포트 JSON 을 그대로 넘기면 된다. */
export interface PdfTransformCheckReport {
	keyPrefix: string;
	/** `<key>-001.jpg`(큰 썸네일) / `<key>-001-s.jpg`(작은 썸네일) — 모든 페이지에 둘 다 있어야 한다. */
	thumbFileNames: string[];
	/** 원본 PDF 주소. */
	lastUrl: string;
	docInfo: {
		pageCount: number;
		pageSizeInfos: PdfTransformPageSizeInfo[];
		[key: string]: unknown;
	};
	[key: string]: unknown;
}
/** 서버 API 설정 — 파트너 세션이면 /embed 가 세션에서 채우므로 보통 생략한다. */
export interface PdfTransformConfig {
	api2Endpoint?: string;
	token?: string;
	partnerId?: string;
	customerUid?: string;
	merchantId?: string;
}
export interface PdfTransformParamsBase {
	/**
	 * 새 프로젝트를 저장할 때의 템플릿 id. 프로젝트는 템플릿이 필수라(서버 제약) pdf-transform 용으로 정해 둔 템플릿을 준다.
	 * project.save 의 인자로도 줄 수 있고, 둘 다 없으면 새 프로젝트 저장이 template-id-required 로 실패한다.
	 */
	templateId?: string;
	config?: PdfTransformConfig;
}
/** pdf-transform 의 시작 파라미터 — 새 문서(리포트 + 주문옵션) 또는 저장된 프로젝트 열기(projectId). */
export type PdfTransformParams = PdfTransformParamsBase & ({
	pdfCheckReport: PdfTransformCheckReport;
	printOrderInfo: PdfTransformOrderInfo;
	projectId?: undefined;
}
/** 리포트를 같이 주면 PDF 의 전체 페이지가 목록에 나오고, 생략하면 문서에 앉아 있는 페이지만 나온다. */
 | {
	projectId: string;
	pdfCheckReport?: PdfTransformCheckReport;
	printOrderInfo?: undefined;
});
/** 지금 문서 요약. 길이 단위는 mm. */
export interface PdfTransformDocumentInfo {
	/** 저장 전이면 null. */
	projectId: string | null;
	templateId: string | null;
	title: string;
	pageCount: number;
	caseCount: number;
	pagePerCase: number;
	productWidth: number;
	productHeight: number;
	pageWidth: number;
	pageHeight: number;
}
/** project.save 결과 — template-editor 와 같은 모양(SaveProjectResultData). */
export interface PdfTransformSaveProjectResult extends Omit<TemplateEditorSaveProjectResult, "templateId"> {
	templateId: string | null;
}
/** pdf-transform 명령 표. 실패는 client:error(command-failed)로 온다. */
export interface PdfTransformCommands {
	"document.get": {
		args: undefined;
		result: PdfTransformDocumentInfo;
	};
	/** 리포트 + 주문옵션으로 새 문서를 만든다 (에디터를 다시 띄운다). 서버에는 project.save 때 저장된다. */
	"project.create": {
		args: {
			pdfCheckReport: PdfTransformCheckReport;
			printOrderInfo: PdfTransformOrderInfo;
			templateId?: string;
		};
		result: PdfTransformDocumentInfo;
	};
	/** 저장된 프로젝트를 연다 (에디터를 다시 띄운다). */
	"project.open": {
		args: {
			projectId: string;
			pdfCheckReport?: PdfTransformCheckReport;
		};
		result: PdfTransformDocumentInfo;
	};
	/**
	 * 문서를 서버에 프로젝트로 저장한다 — 열린 프로젝트가 없거나 saveAs 면 새로 만들고, 아니면 갱신한다.
	 * title 생략 시 주문 제목. (host:save / save() 는 서버에 저장하지 않고 문서 JSON 을 돌려주는 예전 동작 그대로다.)
	 */
	"project.save": {
		args: {
			title?: string;
			saveAs?: boolean;
			templateId?: string;
		} | undefined;
		result: PdfTransformSaveProjectResult;
	};
	/**
	 * 마지막 저장본으로 PDF 를 만들고 URL 을 돌려준다 — 창은 열지 않는다. projectId 생략 시 열린 프로젝트.
	 * 생성에 시간이 걸린다(폴링, 상한 5분) — command() 의 commandTimeoutMs 를 그보다 길게 두거나 비운다.
	 */
	"pdf.download": {
		args: {
			projectId?: string;
		} | undefined;
		result: {
			pdfUrl: string;
		};
	};
}
export type PdfTransformCommandKind = keyof PdfTransformCommands;
export interface PdfTransformEvents {
	/** 문서가 열릴 때마다 (첫 로드 + project.create / project.open). */
	"document.loaded": PdfTransformDocumentInfo;
}
declare const SCV_BASE_EDITOR_PRESET_ID: "scv-base-editor";
export interface ScvBaseEditorParams {
	/** 이 프로젝트를 연다 — templateId 보다 우선. */
	projectId?: string;
	/** 이 템플릿으로 새 프로젝트를 시작한다. */
	templateId?: string;
	/** templateId 로 열 때의 옵션 — 미지정 항목은 템플릿 레코드 기준. */
	createProjectOption?: TemplateEditorCreateProjectOption;
	/** 빈 문서로 시작한다 — projectId · templateId 를 주지 않았을 때. 1.6 추가. */
	newDocument?: ScvBaseEditorNewDocument;
	/** template-editor 와 같은 주입값. 언어는 `config.lang`. chrome 을 숨기는 플래그는 iframe 이 강제하므로 보낼 필요가 없다. */
	config?: TemplateEditorConfig;
	/**
	 * 키 맵 — 캔버스(iframe)에 포커스가 있을 때 듣는 단축키. 키보드 이벤트는 포커스가 있는 프레임에만 가므로,
	 * 캔버스에 포커스가 있는 동안의 키는 iframe 이 들어야 한다. 어떤 키가 무엇을 하는지는 여기서 호스트가 정한다.
	 * 생략하면 기본 맵(인자 없는 명령의 기본 조합 + 방향키 이동), 빈 배열이면 아무 키도 걸지 않는다.
	 * 로드할 때 한 번 정한다. 글자를 편집하는 동안에는 어떤 항목도 처리하지 않는다 (키는 텍스트 입력으로 간다).
	 */
	hotkeys?: ScvBaseEditorHotkey[];
}
/** 빈 문서 — 템플릿에서 나오지 않은 문서(PDF 쪽을 앉히는 문서 등)를 시작할 때. 길이는 mm. */
export interface ScvBaseEditorNewDocument {
	/** 문서 크기 · 재단 여백 · 안전 여백. */
	size: TemplateEditorPageSize;
	/** 스프레드 수. 기본 1. */
	spreadCount?: number;
	/** 건수. 주지 않으면 스프레드 수로 정한다 (2장 이하면 1건, 넘으면 장마다 1건). */
	caseCount?: number;
	/** 건당 페이지. 주지 않으면 스프레드 수로 정한다. */
	pagePerCase?: number;
	/**
	 * 저장(project.save)할 때 프로젝트가 가리킬 템플릿. 템플릿의 내용은 열지 않는다.
	 * 주지 않으면 이 문서는 저장할 수 없다 (save-check-failed · template-required).
	 */
	saveTemplateId?: string;
}
/** 스프레드에 앉힐 원본 PDF 의 한 쪽 (pdfPage.place). 길이는 mm. */
export interface ScvBaseEditorPdfPage {
	/** 원본 PDF 안의 쪽 번호 (1부터). */
	pageNumber: number;
	width: number;
	height: number;
	/** 쪽의 회전 (도) — 0 · 90 · 180 · 270. 기본 0. */
	angle?: number;
	/** 원본 PDF 의 주소 — 인쇄용 PDF 를 만들 때 이 파일의 그 쪽이 들어간다. */
	pdfUrl: string;
	/** 원본 PDF 의 전체 쪽수. */
	pageCount: number;
	/** 캔버스에 그릴 그림의 주소. CORS 로 읽을 수 있어야 한다. */
	thumbUrl: string;
	/** 작은 그림의 주소 — 주지 않으면 thumbUrl 을 쓴다. */
	smallThumbUrl?: string;
}
export type ScvBaseEditorColor = {
	kind: "rgb";
	hex: string;
}
/** c·m·y·k 는 0~100. hex 는 화면에 그릴 색. */
 | {
	kind: "cmyk";
	c: number;
	m: number;
	y: number;
	k: number;
	hex: string;
}
/** value 는 0~255. */
 | {
	kind: "gray";
	value: number;
	hex: string;
} | {
	kind: "spot";
	name: string;
	hex: string;
} | {
	kind: "other";
	hex: string;
};
/** 선택된 도형의 종류. 여러 종류가 섞이면 'multi', 이 표에 없는 종류는 'other'. */
export type ScvBaseEditorSelectionKind = "text" | "image" | "path" | "rect" | "polygon" | "group" | "frame" | "clipping" | "qrcode" | "pdfPage" | "multi" | "other";
export type ScvBaseEditorTextAlign = "left" | "center" | "right" | "justifyLeft" | "justifyRight" | "justifyFull";
export type ScvBaseEditorTool = "select" | "text" | "frame" | "panning";
export type ScvBaseEditorZoomFit = "window" | "vert" | "horz" | "viewCut";
export interface ScvBaseEditorRect {
	x: number;
	y: number;
	w: number;
	h: number;
}
/** blur·distance 는 mm, angle 은 도, opacity 는 0~1. */
export interface ScvBaseEditorShadow {
	color: ScvBaseEditorColor;
	blur: number;
	distance: number;
	angle: number;
	opacity: number;
}
export interface ScvBaseEditorTextStyle {
	fontFamily: string | null;
	/** pt */
	fontSize: number;
	charSpacing: number;
	/** 비율 (1 = 100%) */
	charHScale: number;
	lineSpacing: number;
	paraSpacing: number;
	baselineShift: number;
	align: ScvBaseEditorTextAlign;
	/** 캔버스에서 글자를 편집 중일 때의 캐럿·블록. 편집 중이 아니면 null. */
	editing: {
		start: number;
		end: number;
	} | null;
}
/** 칼선(스티커 재단선)의 모양 — 'free' 는 도형의 윤곽을 따라간다. 나머지는 기성 모양. */
export type ScvBaseEditorDielineShape = "free" | "rect" | "roundRect" | "ellipse";
export interface ScvBaseEditorDieline {
	shape: ScvBaseEditorDielineShape;
	/** 도형에서 띄우는 거리 — 정수 단계 (free 는 0~20, 기성 모양은 −20~20). */
	offset: number;
	/** 윤곽을 다듬는 정도 0~4 — shape 가 'free' 일 때 쓰인다. */
	smoothLevel: number;
	/** 안쪽 구멍을 무시할지 — shape 가 'free' 일 때 쓰인다. */
	removeHoles: boolean;
	/** 모서리 반지름 (mm) — shape 가 'roundRect' 일 때 쓰인다. */
	roundRadius: number;
}
/** 후가공 종류 — 지금은 'embo'(엠보) 하나다. 쓸 수 있는 값은 document.allowAddedworks 로 온다. */
export type ScvBaseEditorAddedwork = string;
export interface ScvBaseEditorSelectionState {
	count: number;
	kind: ScvBaseEditorSelectionKind | null;
	kinds: ScvBaseEditorSelectionKind[];
	locked: boolean;
	/** 선택 박스 — 캔버스 좌표. 호스트는 iframe 의 화면 위치를 더해 쓴다. */
	bound: ScvBaseEditorRect | null;
	/** mm. 아래 속성은 선택이 없으면 null 이고, 여러 개를 선택하면 첫 도형의 값이다. */
	size: {
		width: number;
		height: number;
	} | null;
	angle: number | null;
	/** 크기를 바꿀 때 비율을 지켜야 하는 종류인지. */
	lockRatio: boolean;
	/** 0~1 */
	opacity: number | null;
	/** 그라디언트면 null. 텍스트면 글자 색. */
	fill: ScvBaseEditorColor | null;
	gradient: {
		colors: ScvBaseEditorColor[];
	} | null;
	/** width 는 pt. 없으면 빈 배열. */
	strokes: {
		width: number;
		color: ScvBaseEditorColor;
	}[];
	shadow: ScvBaseEditorShadow | null;
	/** 이미지(또는 이미지가 든 프레임) 하나일 때. */
	image: {
		pixelWidth: number;
		pixelHeight: number;
		dpi: number;
	} | null;
	/** kind 가 'text' 일 때. */
	text: ScvBaseEditorTextStyle | null;
	/** 칼선. 없으면 null. */
	dieline: ScvBaseEditorDieline | null;
	/** 후가공. 도형 하나를 선택했을 때만 값이 있다. */
	addedwork: ScvBaseEditorAddedwork | null;
	/**
	 * 도형 하나(주로 그룹)가 쓰는 참조색 — 같은 id 를 쓰는 곳이 한꺼번에 바뀐다 (`selection.setRefFill`).
	 * 그룹의 색을 모은 뒤(`group.collectColor`)에 채워진다.
	 */
	refFills: {
		id: string;
		color: ScvBaseEditorColor;
	}[];
}
/** 전부 mm. */
export interface ScvBaseEditorPageSize {
	pageWidth: number;
	pageHeight: number;
	productWidth: number;
	productHeight: number;
	pageMarginTop: number;
	pageMarginLeft: number;
	pageMarginRight: number;
	pageMarginBottom: number;
	pageMarginRound: number;
	safeMarginTop: number;
	safeMarginLeft: number;
	safeMarginRight: number;
	safeMarginBottom: number;
	safeMarginRound: number;
}
export interface ScvBaseEditorDocumentState {
	projectId: string | null;
	templateId: string | null;
	title: string | null;
	caseCount: number;
	pagePerCase: number;
	size: ScvBaseEditorPageSize;
	/** loading·saving 동안 편집 명령은 busy 로 거절된다. */
	loading: boolean;
	saving: boolean;
	pdfDownloading: boolean;
	/** 칼선을 편집하는 문서(스티커류)인지 — true 면 도형을 넣을 때 기본 칼선이 붙고 `selection.setDieline` 을 쓸 수 있다. */
	showDiecutEdit: boolean;
	/** 이 문서에서 쓸 수 있는 후가공 (`selection.setAddedwork`). */
	allowAddedworks: ScvBaseEditorAddedwork[];
}
/** 현재 스프레드의 배경. */
export interface ScvBaseEditorBackgroundState {
	hasBackground: boolean;
	/** 단색 배경이면 그 색. 사진 배경이거나 배경이 없으면 null. */
	color: ScvBaseEditorColor | null;
	/** 배경 편집 모드 — 켜져 있으면 캔버스에서 배경 도형을 직접 고른다 (`bg.editModeOn` / `bg.editModeOff`). */
	editMode: boolean;
}
export type ScvBaseEditorFieldKind = "text" | "qr" | "image";
export interface ScvBaseEditorFieldBase {
	id: string;
	/** 데이터를 채울 때의 이름 — 같은 종류 안에서 유일하다. */
	key: string;
	label?: string;
	seq: number;
	/** 필드가 있는 스프레드 (0부터). */
	pageIdx: number;
}
export interface ScvBaseEditorTextField extends ScvBaseEditorFieldBase {
	text: string;
}
export interface ScvBaseEditorQrField extends ScvBaseEditorFieldBase {
	code: string;
}
export interface ScvBaseEditorImageField extends ScvBaseEditorFieldBase {
	url: string;
}
/** 문서의 데이터 필드 — 종류별로 seq 순. 텍스트는 같은 key 의 조각들을 한 줄로 싣는다. */
export interface ScvBaseEditorFieldsState {
	text: ScvBaseEditorTextField[];
	qr: ScvBaseEditorQrField[];
	image: ScvBaseEditorImageField[];
}
export interface ScvBaseEditorSpreadState {
	/** 0부터. */
	current: number;
	count: number;
}
export interface ScvBaseEditorHistoryState {
	undoCount: number;
	redoCount: number;
}
export interface ScvBaseEditorViewState {
	/** 퍼센트 */
	zoom: number;
	/** 맞춤 상태가 아니면 null. */
	fit: ScvBaseEditorZoomFit | null;
	tool: ScvBaseEditorTool;
	fieldBlocks: boolean;
	/** 캔버스에서 포인터를 누르고 있는 동안 true — 호스트가 캔버스 위에 띄운 UI 를 숨길 때 쓴다. */
	mouseDown: boolean;
}
/** 스프레드 썸네일 — index 는 0부터, url 은 data URL. */
export interface ScvBaseEditorThumbnail {
	index: number;
	url: string;
}
/** 프레임 안 이미지를 편집하는 동안의 이미지 상태 — 호스트가 프레임 편집 바(줌 · 각도)를 그릴 때 쓴다. */
export interface ScvBaseEditorFrameImageState {
	/** 이미지의 배율. 편집을 확정하면 크기에 접혀 1 로 돌아가므로, 보통 편집을 시작할 때 1 이다. */
	scale: number;
	/** 도 */
	angle: number;
}
/** `state.get` 의 결과. 각 필드는 대응하는 이벤트의 data 와 같은 타입이다 — 이벤트가 오면 그 필드를 덮어쓰면 된다. */
export interface ScvBaseEditorState {
	document: ScvBaseEditorDocumentState;
	spread: ScvBaseEditorSpreadState;
	/** 스프레드 순서대로. 편집하면 현재 스프레드의 것이 잠시 뒤 다시 그려져 thumbnails.changed 로 온다. */
	thumbnails: ScvBaseEditorThumbnail[];
	selection: ScvBaseEditorSelectionState;
	history: ScvBaseEditorHistoryState;
	view: ScvBaseEditorViewState;
	background: ScvBaseEditorBackgroundState;
	fields: ScvBaseEditorFieldsState;
	/** 프레임 안 이미지를 편집 중이면(view.tool === 'frame') 그 이미지의 배율·각도. 아니면 null. */
	frameImage: ScvBaseEditorFrameImageState | null;
	/** 인자 없는 명령(ScvBaseEditorActionCommand)의 활성 상태 — 명령 이름 → 지금 실행할 수 있는지. */
	commands: Record<string, boolean>;
}
/** 명령 인자로 받는 색 — rgb 와 cmyk 만. cmyk 의 hex(화면 색)는 생략하면 에디터가 계산한다. */
export type ScvBaseEditorColorInput = {
	kind: "rgb";
	hex: string;
} | {
	kind: "cmyk";
	c: number;
	m: number;
	y: number;
	k: number;
	hex?: string;
};
/** width 는 pt. */
export interface ScvBaseEditorStrokeInput {
	width: number;
	color: ScvBaseEditorColorInput;
}
/** 바꿀 필드만 준다 — 빠진 것은 지금 값(꺼져 있었으면 에디터 기본값). blur·distance 는 mm. */
export interface ScvBaseEditorShadowInput {
	color?: ScvBaseEditorColorInput;
	blur?: number;
	distance?: number;
	angle?: number;
	opacity?: number;
}
/** `document.setSize` 의 인자 (mm) — 둥근 모서리·안전 여백은 생략하면 0. */
export interface ScvBaseEditorPageSizeInput {
	pageWidth: number;
	pageHeight: number;
	productWidth: number;
	productHeight: number;
	pageMarginTop: number;
	pageMarginLeft: number;
	pageMarginRight: number;
	pageMarginBottom: number;
	pageMarginRound?: number;
	safeMarginTop?: number;
	safeMarginLeft?: number;
	safeMarginRight?: number;
	safeMarginBottom?: number;
	safeMarginRound?: number;
}
/** 자산 목록의 한 쪽 — 종류와 무관한 공통 모양. */
export interface ScvBaseEditorAssetPage<T> {
	items: T[];
	/** 1부터. */
	page: number;
	hasNext: boolean;
}
/** 자산 항목 — 종류와 무관한 공통 모양. 삽입·드래그는 id 로 가리킨다. */
export interface ScvBaseEditorAsset {
	id: string;
	name: string;
	thumbnailUrl: string | null;
	/** 원본 크기 (px) — 내 이미지·사진·배경. */
	width?: number;
	height?: number;
	/** 스프레드 수 — 내 디자인만. */
	pageCount?: number;
}
export interface ScvBaseEditorAssetListArgs {
	query?: string;
	tag?: string;
	categoryId?: string;
	/** 1부터 (기본 1). */
	page?: number;
}
/** `selection.getImage` 의 결과 — Blob 은 postMessage(structured clone)를 그대로 건넌다. */
export interface ScvBaseEditorSelectedImage {
	blob: Blob;
	/** 원본 크기 (px). */
	width: number;
	height: number;
}
/** 호스트에서 끌어다 놓을 수 있는 자산 종류. */
export type ScvBaseEditorDragKind = "clipart" | "logo" | "textPreset" | "myImage" | "photo" | "background" | "myDesign";
/** `selection.setDieline` 의 인자 — 바꿀 것만 준다. 빠진 것은 지금 값(칼선이 없었으면 에디터 기본값). */
export interface ScvBaseEditorDielineInput {
	shape?: ScvBaseEditorDielineShape;
	offset?: number;
	smoothLevel?: number;
	removeHoles?: boolean;
	/** mm */
	roundRadius?: number;
}
/** `project.save` 의 인자. */
export interface ScvBaseEditorSaveProjectArgs {
	/** 생략하면 지금 문서의 제목. */
	title?: string;
	/** true 면 항상 새 프로젝트로 저장한다 (기본 false — 열린 프로젝트를 덮어쓰고, 없으면 새로 만든다). */
	saveAs?: boolean;
}
export interface ScvBaseEditorTemplateAsset {
	id: string;
	name: string;
	/** 첫 페이지의 썸네일. 없으면 null. */
	thumbnailUrl: string | null;
	/** 문서 크기 (mm). */
	width: number;
	height: number;
	pageCount: number;
}
export interface ScvBaseEditorTemplateListArgs {
	/** 이름 검색어. */
	query?: string;
	tag?: string;
	/** 1부터 (기본 1). */
	page?: number;
	/** true(기본)면 지금 문서와 같은 상품의 템플릿만. 문서에 상품 정보가 없으면(빈 문서) 전체. false 면 항상 전체. */
	sameProduct?: boolean;
}
export interface ScvBaseEditorFont {
	/** `text.setFontFamily` 에 넘기는 이름. */
	familyName: string;
	/** 목록에 보여 줄 이름. */
	name: string;
	/** 폰트 미리보기 이미지. */
	previewUrl?: string;
}
declare const SCV_BASE_EDITOR_ACTION_COMMANDS: readonly [
	"edit.delete",
	"edit.copy",
	"edit.paste",
	"edit.duplicate",
	"edit.lock",
	"edit.unlock",
	"edit.undo",
	"edit.redo",
	"group.group",
	"group.ungroup",
	"align.left",
	"align.hcenter",
	"align.right",
	"align.top",
	"align.vcenter",
	"align.bottom",
	"arrange.horz",
	"arrange.vert",
	"order.bringToFront",
	"order.bringForward",
	"order.sendBackward",
	"order.sendToBack",
	"view.zoomIn",
	"view.zoomOut",
	"view.zoomFit",
	"tool.select",
	"tool.panning",
	"spread.prev",
	"spread.next",
	"text.alignLeft",
	"text.alignCenter",
	"text.alignRight",
	"text.alignJustify",
	"spread.add",
	"spread.duplicate",
	"spread.remove",
	"spread.moveUp",
	"spread.moveDown",
	"frame.convert",
	"frame.edit",
	"frame.commit",
	"frame.rollback",
	"frame.remove",
	"bg.set",
	"bg.editModeOn",
	"bg.editModeOff",
	"data.addFieldWithSelection",
	"data.addField",
	"data.addQrField",
	"data.addImageField",
	"group.collectColor"
];
export type ScvBaseEditorActionCommand = (typeof SCV_BASE_EDITOR_ACTION_COMMANDS)[number];
/**
 * 키 맵의 한 항목. `combo` 의 문법은 mousetrap 이다 — `mod+z`, `shift+mod+]`, `pageup`, `left` …
 * (`mod` 는 맥에서 cmd, 그 밖에서는 ctrl). 같은 조합이 두 번 나오면 뒤의 것이 이긴다.
 *  - 명령: iframe 이 그 키를 듣고 바로 실행한다 (호스트와의 왕복이 없다). 지금 실행할 수 없으면 아무 일도 없다.
 *    인자를 받는 명령은 `selection.move` 뿐이다 (dx · dy 는 mm).
 *  - 알림(`notify`): iframe 이 브라우저 기본 동작을 막고 `canvas.hotkey` 이벤트로 알린다 — 호스트가 자기 동작(저장 등)을 실행한다.
 */
export type ScvBaseEditorHotkey = {
	combo: string;
	command: ScvBaseEditorActionCommand;
} | {
	combo: string;
	command: "selection.move";
	args: {
		dx: number;
		dy: number;
	};
} | {
	combo: string;
	notify: true;
};
declare const SCV_BASE_EDITOR_ERROR_CODES: readonly [
	"not-ready",
	"busy",
	"invalid-params",
	"unsupported",
	"command-failed",
	"not-available",
	"no-selection",
	"wrong-selection",
	"selection-locked",
	"not-found",
	"conflict",
	"not-allowed",
	"save-check-failed",
	"not-saved",
	"network",
	"unauthorized",
	"server-error",
	"pdf-failed",
	"load-failed"
];
/**
 * 명령이 실패했을 때의 코드 (client:error.code → SDK 의 EmbedCommandError.code). 호스트는 문장이 아니라 코드로 분기한다.
 * 한번 낸 코드의 이름과 뜻은 바꾸지 않는다. 새 실패 패턴이 나오면 코드가 늘 수 있다 — 모르는 코드는 일반 오류로 다룬다.
 *
 * `message` 는 사용자에게 그대로 보여 줄 수 있는 문장이다 — 시작 옵션의 `config.lang` 에 맞춘다 (ko · ja · en. 생략하면 ko,
 * 그 밖의 언어는 en). 문장은 계약이 아니다 — 문구는 바뀔 수 있으니 비교하지 않는다.
 * 무엇이 틀렸는지(어느 인자, 어느 id)는 문장에 없다. iframe 의 콘솔에 `[scv4] command failed …` 로 남는다.
 *
 * | 코드 | 뜻 | 호스트가 할 일 |
 * | --- | --- | --- |
 * | not-ready · busy | 엔진이 아직 없다 · 문서를 열거나 저장하는 중이다 | 잠시 뒤 다시 |
 * | invalid-params | 인자가 틀렸다 (모양 · 범위) | 호스트의 버그 |
 * | unsupported | 모르는 명령이다 | — |
 * | not-available | 지금 상태에서는 안 되는 명령이다 | 버튼을 꺼 두었어야 한다 (state.commands) |
 * | no-selection · wrong-selection · selection-locked | 선택이 없다 · 대상이 아니다 · 잠겨 있다 | 선택하라고 안내 |
 * | not-found | 가리킨 것(id)이 없다 | 목록을 다시 받는다 |
 * | conflict | 이미 쓰이는 이름이다 | 다른 이름을 받는다 |
 * | not-allowed | 문서 규칙이 허용하지 않는다 | 그 기능을 숨긴다 |
 * | not-saved | 저장한 적이 없다 | 먼저 저장 |
 * | load-failed | 자원(폰트 목록 · 폰트 파일 · 이미지)을 불러오지 못했다 | 재시도 |
 * | save-check-failed | 저장 전 검사에 걸렸다 — 세부 사유가 온다 | 사용자에게 고치라고 안내 |
 * | pdf-failed | 서버의 PDF 작업이 오류로 끝났다 — 세부 사유가 온다 | 안내, 재시도 |
 * | network · unauthorized · server-error | 서버에 닿지 못했다 · 인증이 만료됐다 · 서버 오류 | 재시도, 다시 로그인 |
 * | command-failed | 그 밖의 실패 | 일반 오류 표시 |
 */
export type ScvBaseEditorErrorCode = (typeof SCV_BASE_EDITOR_ERROR_CODES)[number];
declare const SCV_BASE_EDITOR_ERROR_REASONS: {
	readonly "not-allowed": readonly [
		"overlap",
		"has-whole-field",
		"whole-with-fields",
		"out-of-range"
	];
	readonly "save-check-failed": readonly [
		"diecut-collision",
		"diecut-minsize",
		"template-required"
	];
	readonly "pdf-failed": readonly [
		"generation",
		"preflight"
	];
};
/**
 * 세부 사유 (client:error.reason → SDK 의 EmbedCommandError.reason) — 한 코드 안에 사유가 여럿일 때 온다.
 * 코드처럼 고정된 문자열이다. 여기 없는 코드는 reason 이 없다. 사유는 늘 수 있다 — 모르는 사유는 그 코드의 일반적인 경우로 다룬다.
 *
 * | 코드 | reason | 뜻 |
 * | --- | --- | --- |
 * | not-allowed | overlap | 구간 필드 — 고른 구간이 다른 필드와 겹친다 |
 * | not-allowed | has-whole-field | 구간 필드 — 그 텍스트는 이미 전체가 한 필드다 |
 * | not-allowed | whole-with-fields | 구간 필드가 있는 텍스트를 전체 필드로 만들려 했다 |
 * | not-allowed | out-of-range | 구간 필드 — 구간이 글자 범위를 벗어났다 |
 * | save-check-failed | diecut-collision | 칼선끼리 간격이 모자란다. 걸린 도형이 선택된 채로 끝난다 |
 * | save-check-failed | diecut-minsize | 칼선이 최소 크기보다 작다. 걸린 도형이 선택된 채로 끝난다 |
 * | save-check-failed | template-required | 템플릿 없이 새 프로젝트로 저장하려 했다 |
 * | pdf-failed | generation | 서버의 PDF 생성 작업이 오류로 끝났다 |
 * | pdf-failed | preflight | 자동점검(preflight)이 오류로 끝났다 |
 */
export type ScvBaseEditorErrorReason = {
	[C in keyof typeof SCV_BASE_EDITOR_ERROR_REASONS]: (typeof SCV_BASE_EDITOR_ERROR_REASONS)[C][number];
};
/** scv-base-editor 명령 표 — kind → { args, result }. */
export type ScvBaseEditorCommands = {
	[K in ScvBaseEditorActionCommand]: {
		args: undefined;
		result: undefined;
	};
} & {
	/** 전체 상태 — 로드 직후(onLoaded)와 document.loaded 를 받았을 때 호스트의 상태를 채운다. */
	"state.get": {
		args: undefined;
		result: ScvBaseEditorState;
	};
	/** 지금 열린 문서 정보 (스프레드 썸네일 포함). */
	"document.get": {
		args: undefined;
		result: TemplateEditorDocumentInfo;
	};
	/** 템플릿으로 새 프로젝트를 시작한다. 저장(project.save)하기 전에는 프로젝트 id 가 없다. */
	"project.create": {
		args: {
			templateId: string;
			option?: TemplateEditorCreateProjectOption;
		};
		result: TemplateEditorDocumentInfo;
	};
	/** 저장된 프로젝트를 연다. */
	"project.open": {
		args: {
			projectId: string;
		};
		result: TemplateEditorDocumentInfo;
	};
	/** 프로젝트로 저장한다. 저장하면 문서의 projectId 가 정해진다 (document.changed 로 온다). */
	"project.save": {
		args: ScvBaseEditorSaveProjectArgs | undefined;
		result: TemplateEditorSaveProjectResult;
	};
	/** 마지막 저장본으로 PDF 를 만들고 URL 을 돌려준다 — 창은 호스트가 연다. 저장한 적이 없으면 not-saved, 서버 작업이 오류로 끝나면 pdf-failed (세부 사유). */
	"pdf.download": {
		args: undefined;
		result: {
			pdfUrl: string;
		};
	};
	/** 배율(퍼센트) 또는 맞춤. */
	"view.setZoom": {
		args: {
			percent: number;
		} | {
			fit: ScvBaseEditorZoomFit;
		};
		result: undefined;
	};
	/** 재단선·안전선 표시 — 준 것만 바꾼다. 문서를 열면 에디터 기본값으로 돌아간다. */
	"view.setGuides": {
		args: {
			cutLine?: boolean;
			safeLine?: boolean;
		};
		result: undefined;
	};
	/** 현재 스프레드 — index 는 0부터. */
	"spread.setCurrent": {
		args: {
			index: number;
		};
		result: undefined;
	};
	/**
	 * 원본 PDF 의 한 쪽을 그 스프레드(0부터) 한가운데에 원래 크기로 앉힌다. 스프레드마다 하나다 — 이미 앉은 쪽은 바뀐다.
	 * 현재 스프레드는 바꾸지 않는다. 실행 취소 기록에 남지 않는다. 그림을 받지 못하면 load-failed. 1.6 추가.
	 */
	"pdfPage.place": {
		args: {
			spreadIndex: number;
			page: ScvBaseEditorPdfPage;
		};
		result: undefined;
	};
	"selection.clear": {
		args: undefined;
		result: undefined;
	};
	/** 상대 이동 (mm). 잠긴 도형은 실패한다. */
	"selection.move": {
		args: {
			dx: number;
			dy: number;
		};
		result: undefined;
	};
	/** 크기 (mm). 하나만 주면 비율을 지켜야 하는 종류(selection.lockRatio)는 같이 바뀌고, 아니면 그 변만 바뀐다. */
	"selection.setSize": {
		args: {
			width?: number;
			height?: number;
		};
		result: undefined;
	};
	/** 각도 (도). */
	"selection.setAngle": {
		args: {
			angle: number;
		};
		result: undefined;
	};
	/** 투명도 (0~1). */
	"selection.setOpacity": {
		args: {
			opacity: number;
		};
		result: undefined;
	};
	/** 채움 색. 텍스트면 글자 색이다. 그라디언트가 풀린다. */
	"selection.setFill": {
		args: {
			color: ScvBaseEditorColorInput;
		};
		result: undefined;
	};
	/** 선. 빈 배열이면 제거. 텍스트가 아니면 첫 항목만 쓰인다. */
	"selection.setStroke": {
		args: {
			strokes: ScvBaseEditorStrokeInput[];
		};
		result: undefined;
	};
	/** 그림자. null 이면 제거. */
	"selection.setShadow": {
		args: {
			shadow: ScvBaseEditorShadowInput | null;
		};
		result: undefined;
	};
	/** 이미 그라디언트인 도형의 색만 앞에서부터 바꾼다 (rgb 만). 새로 만들지 못하고, 실행 취소되지 않는다. */
	"selection.setGradientColors": {
		args: {
			colors: ScvBaseEditorColorInput[];
		};
		result: undefined;
	};
	/** `font.list` 의 familyName. 그 폰트를 처음 쓰면 폰트 파일을 받느라 오래 걸린다. */
	"text.setFontFamily": {
		args: {
			familyName: string;
		};
		result: undefined;
	};
	/** pt */
	"text.setFontSize": {
		args: {
			size: number;
		};
		result: undefined;
	};
	"text.setCharSpacing": {
		args: {
			value: number;
		};
		result: undefined;
	};
	"text.setLineSpacing": {
		args: {
			value: number;
		};
		result: undefined;
	};
	/** 장평 — 비율 (1 = 100%). */
	"text.setCharHScale": {
		args: {
			value: number;
		};
		result: undefined;
	};
	"text.setBaselineShift": {
		args: {
			value: number;
		};
		result: undefined;
	};
	"shape.insertText": {
		args: undefined;
		result: undefined;
	};
	"shape.insertQrcode": {
		args: {
			code: string;
		};
		result: undefined;
	};
	/** 에디터가 그 URL 의 이미지를 직접 받는다 — 이미지 서버의 CORS 가 열려 있어야 한다. */
	"shape.insertImage": {
		args: {
			url: string;
		};
		result: undefined;
	};
	"font.list": {
		args: undefined;
		result: {
			fonts: ScvBaseEditorFont[];
		};
	};
	/** 문서(모든 스프레드)의 크기와 여백. params.config.canChangePage 가 true 일 때만. */
	"document.setSize": {
		args: ScvBaseEditorPageSizeInput;
		result: undefined;
	};
	/** 모든 스프레드의 썸네일을 다시 그린다 — 결과는 thumbnails.changed 로 온다. */
	"spread.refreshThumbnails": {
		args: undefined;
		result: undefined;
	};
	/** 템플릿 목록 한 쪽. */
	"templateAsset.list": {
		args: ScvBaseEditorTemplateListArgs | undefined;
		result: ScvBaseEditorAssetPage<ScvBaseEditorTemplateAsset>;
	};
	/**
	 * 그 템플릿으로 문서를 통째로 바꾼다 — 삽입이 아니다. 편집하던 내용은 사라지므로 확인은 호스트가 받는다.
	 * 끝나면 열린 문서 정보로 응답하고 document.loaded 이벤트가 온다 (받으면 state.get 으로 상태를 다시 채운다).
	 */
	"templateAsset.apply": {
		args: {
			id: string;
		};
		result: TemplateEditorDocumentInfo;
	};
	/** 클립아트 목록 한 쪽. */
	"clipart.list": {
		args: ScvBaseEditorAssetListArgs | undefined;
		result: ScvBaseEditorAssetPage<ScvBaseEditorAsset>;
	};
	/** 현재 스프레드 가운데에 놓고 선택한다. */
	"clipart.insert": {
		args: {
			id: string;
		};
		result: undefined;
	};
	/** 로고 — 클립아트와 같은 모양. */
	"logo.list": {
		args: ScvBaseEditorAssetListArgs | undefined;
		result: ScvBaseEditorAssetPage<ScvBaseEditorAsset>;
	};
	"logo.insert": {
		args: {
			id: string;
		};
		result: undefined;
	};
	/** 텍스트 프리셋(꾸며진 글자 묶음) — 클립아트와 같은 모양. */
	"textPreset.list": {
		args: ScvBaseEditorAssetListArgs | undefined;
		result: ScvBaseEditorAssetPage<ScvBaseEditorAsset>;
	};
	"textPreset.insert": {
		args: {
			id: string;
		};
		result: undefined;
	};
	/**
	 * 이 고객이 올린 이미지 목록. 받은 항목은 에디터가 기억한다 — myImage.insert / insertToFrame / drag.start 는
	 * 목록(또는 upload)으로 받은 id 만 된다. page 1 은 목록을 새로 받고, 그 뒤 쪽은 새로 받은 항목만 돌려준다.
	 */
	"myImage.list": {
		args: {
			page?: number;
		} | undefined;
		result: ScvBaseEditorAssetPage<ScvBaseEditorAsset>;
	};
	/** 이미지 파일을 올리고 목록에 더한다 (문서에 넣지는 않는다). 파일 선택 창은 호스트가 띄운다. */
	"myImage.upload": {
		args: {
			file: File;
		};
		result: ScvBaseEditorAsset;
	};
	"myImage.delete": {
		args: {
			id: string;
		};
		result: undefined;
	};
	/** 현재 스프레드 가운데에 놓고 선택한다. */
	"myImage.insert": {
		args: {
			id: string;
		};
		result: undefined;
	};
	/** 선택된 프레임에 넣는다. 선택이 프레임이 아니면 wrong-selection. */
	"myImage.insertToFrame": {
		args: {
			id: string;
		};
		result: undefined;
	};
	/**
	 * 선택된 이미지의 원본 — 파일 그대로(다시 인코딩하지 않는다)와 픽셀 크기. 호스트가 이미지를 가공할 때(배경 제거 등) 쓴다.
	 * 선택이 이미지 도형 하나일 때만 된다 (selection.kind === 'image', count === 1) — 그룹 · 프레임 안의 이미지는 wrong-selection.
	 * 원본을 받지 못하면 load-failed.
	 */
	"selection.getImage": {
		args: undefined;
		result: ScvBaseEditorSelectedImage;
	};
	/**
	 * 선택된 이미지의 그림을 내 이미지(myImage.list / upload 로 받은 id)로 바꾼다. 위치 · 각도 · 순서 · 스타일은 그대로고
	 * 선택도 남는다 (undo 한 번). 픽셀 크기가 같으면 크기도 그대로, 다르면 지금 상자 안에 새 그림의 비율로 맞춘다.
	 * 선택이 이미지 도형 하나가 아니면 wrong-selection, 잠겨 있으면 selection-locked.
	 */
	"selection.replaceImage": {
		args: {
			id: string;
		};
		result: undefined;
	};
	/**
	 * 호스트 썸네일 → 캔버스 드래그&드롭. 브라우저는 부모 페이지에서 시작한 드래그를 다른 출처의 iframe 으로 넘겨주지 않으므로
	 * (HTML5 드래그를 쓸 수 없다) 호스트가 포인터를 직접 따라가며 좌표를 보낸다:
	 *   drag.start(끌기 시작) → drag.over(캔버스 위에 있는 동안, 프레임당 한 번) → drag.drop(캔버스 위에서 놓음) 또는 drag.end(밖에서 놓음·취소)
	 * 좌표는 캔버스 좌표 — iframe 좌상단이 원점인 CSS px (clientX − iframe.getBoundingClientRect().left).
	 * 끄는 동안 포인터를 계속 받으려면 썸네일에 setPointerCapture 를 건다 (포인터가 iframe 위로 가도 이벤트가 호스트로 온다).
	 */
	"drag.start": {
		args: {
			kind: ScvBaseEditorDragKind;
			id: string;
		};
		result: undefined;
	};
	/** 이미지를 프레임 위로 가져가면 프레임 안에 미리보기가 뜬다. 드래그가 걸려 있지 않으면 무시된다. */
	"drag.over": {
		args: {
			x: number;
			y: number;
		};
		result: undefined;
	};
	/**
	 * 그 자리에 삽입한다 (이미지를 프레임 위에 놓으면 프레임에 들어간다). 삽입이 끝난 뒤에 응답한다 — 사진은 몇 초가 걸릴 수 있다.
	 * 삽입의 실패는 이 명령의 실패로 온다. 걸린 드래그가 없으면 not-available. 배경 사진을 빈 곳에 놓으면 아무 일도 없이 성공으로 끝난다.
	 * 무엇을 어디에 놓았는지는 이 메시지가 닿은 시점에 정해진다 — 응답을 기다리지 않고 다음 드래그를 시작해도 된다.
	 */
	"drag.drop": {
		args: {
			x: number;
			y: number;
		};
		result: undefined;
	};
	"drag.end": {
		args: undefined;
		result: undefined;
	};
	/**
	 * 사진 검색. 받은 항목은 에디터가 기억한다 — photo.insert / insertToFrame / drag.start 는 목록으로 받은 id 만 된다.
	 * page 1 은 목록을 새로 받고, 그 뒤 쪽은 새로 받은 항목만 돌려준다.
	 */
	"photo.list": {
		args: {
			query?: string;
			page?: number;
		} | undefined;
		result: ScvBaseEditorAssetPage<ScvBaseEditorAsset>;
	};
	/** 현재 스프레드 가운데에 놓고 선택한다. 서버가 외부 사진을 가져오므로 다른 삽입보다 오래 걸린다. */
	"photo.insert": {
		args: {
			id: string;
		};
		result: undefined;
	};
	/** 선택된 프레임에 넣는다. 선택이 프레임이 아니면 wrong-selection. */
	"photo.insertToFrame": {
		args: {
			id: string;
		};
		result: undefined;
	};
	/** 배경용 사진 검색 — photo.list 와 같은 규칙. 끌어다 놓기(drag.start 의 'background')는 프레임 위에 놓을 때만 들어간다. */
	"background.list": {
		args: {
			query?: string;
			page?: number;
		} | undefined;
		result: ScvBaseEditorAssetPage<ScvBaseEditorAsset>;
	};
	/** 현재 스프레드의 배경을 그 사진으로 바꾼다. 결과는 background.changed 로 온다. */
	"background.setImage": {
		args: {
			id: string;
		};
		result: undefined;
	};
	/** 현재 스프레드의 배경을 단색으로 바꾼다. */
	"background.setColor": {
		args: {
			color: ScvBaseEditorColorInput;
		};
		result: undefined;
	};
	/** 현재 스프레드의 배경을 없앤다. */
	"background.clear": {
		args: undefined;
		result: undefined;
	};
	/** 이 고객이 올린 디자인(AI/EPS 를 변환한 것) 목록. 올리기는 지원하지 않는다. */
	"myDesign.list": {
		args: {
			query?: string;
			page?: number;
		} | undefined;
		result: ScvBaseEditorAssetPage<ScvBaseEditorAsset>;
	};
	/** 그 디자인의 한 스프레드(기본 0)를 도형으로 가져와 현재 스프레드 가운데에 놓는다. */
	"myDesign.insert": {
		args: {
			id: string;
			spreadIndex?: number;
		};
		result: undefined;
	};
	"myDesign.delete": {
		args: {
			id: string;
		};
		result: undefined;
	};
	/** 편집 중인 이미지의 배율·각도. 편집 중이 아니면 null. state.frameImage 와 같은 값이다 — 바뀌면 frameImage.changed 로도 온다. */
	"frame.getImageState": {
		args: undefined;
		result: ScvBaseEditorFrameImageState | null;
	};
	/** 이미지를 한 단계 키우거나 줄인다 — step 1 이 배율 0.03 (−10~10 이 적당하다). 프레임을 덮지 못할 만큼은 줄지 않는다. */
	"frame.stepImageZoom": {
		args: {
			step: number;
		};
		result: undefined;
	};
	/** 이미지의 각도 (도, 절대값). */
	"frame.setImageAngle": {
		args: {
			angle: number;
		};
		result: undefined;
	};
	/** 칼선. null 이면 제거, 준 것만 바꾼다 ({} 면 기본 칼선). document.showDiecutEdit 가 false 인 문서에서는 not-available. */
	"selection.setDieline": {
		args: {
			dieline: ScvBaseEditorDielineInput | null;
		};
		result: undefined;
	};
	/** 후가공. null 이면 제거. document.allowAddedworks 에 있는 값만 된다. 이미지가 든 그룹에는 적용되지 않는다 (not-allowed). */
	"selection.setAddedwork": {
		args: {
			addedwork: ScvBaseEditorAddedwork | null;
		};
		result: undefined;
	};
	/** 참조색 하나를 바꾼다 — 그 색을 쓰는 곳이 모두 바뀐다. id 는 selection.refFills 의 것. */
	"selection.setRefFill": {
		args: {
			id: string;
			color: ScvBaseEditorColorInput;
		};
		result: undefined;
	};
	/**
	 * 그룹의 색을 keep 에 든 색으로만 줄인다 — keep 은 selection.refFills 의 순번(0부터). 먼저 group.collectColor 로 색을 모은다.
	 * 실행 취소되지 않는다.
	 */
	"selection.reduceColors": {
		args: {
			keep: number[];
		};
		result: undefined;
	};
	/** 캔버스에 필드 영역을 표시할지 (view.fieldBlocks). */
	"view.setFieldBlocks": {
		args: {
			visible: boolean;
		};
		result: undefined;
	};
	/** 필드의 값을 바꾼다 — 텍스트는 글자, QR 은 코드, 이미지는 URL. */
	"fields.setValue": {
		args: {
			fieldKind: ScvBaseEditorFieldKind;
			id: string;
			value: string;
		};
		result: undefined;
	};
	/** key·label 을 바꾼다. 같은 종류의 다른 필드가 쓰는 key 면 conflict. */
	"fields.rename": {
		args: {
			fieldKind: ScvBaseEditorFieldKind;
			id: string;
			key?: string;
			label?: string;
		};
		result: undefined;
	};
	/** 필드만 없앤다 — 도형은 남는다. */
	"fields.delete": {
		args: {
			fieldKind: ScvBaseEditorFieldKind;
			id: string;
		};
		result: undefined;
	};
};
/** 상태 이벤트는 변경분이 아니라 그 영역의 전체 스냅샷을 싣는다. */
export interface ScvBaseEditorEvents {
	/** 문서가 열릴 때마다. 받으면 `state.get` 으로 상태를 다시 채운다. */
	"document.loaded": TemplateEditorDocumentInfo;
	"document.changed": ScvBaseEditorDocumentState;
	"selection.changed": ScvBaseEditorSelectionState;
	/** 선택 박스의 위치만 바뀐 경우 (줌·스크롤) — 프레임당 한 번. */
	"selection.boundChanged": {
		bound: ScvBaseEditorRect | null;
	};
	"history.changed": ScvBaseEditorHistoryState;
	"view.changed": ScvBaseEditorViewState;
	/** 현재 스프레드의 배경 — 스프레드를 넘겨도 온다. */
	"background.changed": ScvBaseEditorBackgroundState;
	/** 문서의 데이터 필드 전체. */
	"fields.changed": ScvBaseEditorFieldsState;
	/**
	 * 프레임 안 이미지 편집 — 편집에 들어가면 그 이미지의 배율·각도, 바뀔 때마다 새 값, 나오면(확정·취소) null.
	 * 명령(frame.stepImageZoom / setImageAngle)뿐 아니라 캔버스에서 휠로 확대해도 온다.
	 */
	"frameImage.changed": ScvBaseEditorFrameImageState | null;
	"spread.changed": ScvBaseEditorSpreadState;
	/** 스프레드 썸네일 전체 — 하나만 다시 그려져도 전체를 싣는다. */
	"thumbnails.changed": ScvBaseEditorThumbnail[];
	"commands.changed": Record<string, boolean>;
	/** 캔버스에서 우클릭한 지점 (캔버스 좌표). iframe 은 메뉴를 띄우지 않는다 — 호스트가 띄운다. */
	"canvas.contextMenu": {
		x: number;
		y: number;
	};
	/** 키 맵에서 알림(`notify`)으로 정한 조합이 눌렸다 (캔버스에 포커스가 있을 때). 브라우저 기본 동작은 iframe 이 막았다. */
	"canvas.hotkey": {
		combo: string;
	};
}
export declare const DEFAULT_PRESET_ID: "default";
/** 명령/이벤트가 없는 에디터의 빈 표. */
export interface NoCommands {
}
export interface NoEvents {
}
/**
 * 임베드할 수 있는 에디터 목록 — presetId → { params, commands, events }. 호스트 SDK 의 `createEmbed` 가
 * `session.editor.presetId` 로 이 표를 골라 params / command() / onEvent 의 타입을 정한다.
 * 에디터를 추가할 때(StickerEditor, ImpositionEditor …)는 여기에 한 줄을 더한다 — 와이어는 그대로다.
 * params 가 undefined 를 허용하면 생략할 수 있다.
 */
export interface EmbedEditorRegistry {
	[DEFAULT_PRESET_ID]: {
		params: undefined;
		commands: NoCommands;
		events: NoEvents;
	};
	[TEMPLATE_EDITOR_PRESET_ID]: {
		params: TemplateEditorParams | undefined;
		commands: TemplateEditorCommands;
		events: TemplateEditorEvents;
	};
	[PDF_TRANSFORM_PRESET_ID]: {
		params: PdfTransformParams;
		commands: PdfTransformCommands;
		events: PdfTransformEvents;
	};
	[FIELD_EDITOR_PRESET_ID]: {
		params: FieldEditorParams;
		commands: FieldEditorCommands;
		events: NoEvents;
	};
	[SCV_BASE_EDITOR_PRESET_ID]: {
		params: ScvBaseEditorParams | undefined;
		commands: ScvBaseEditorCommands;
		events: ScvBaseEditorEvents;
	};
}
export type EmbedEditorKind = keyof EmbedEditorRegistry;
/** 에디터 K 의 params 필드 — undefined 를 허용하면 optional. 레지스트리에 없는 presetId(string)는 검사하지 않는다. */
export type EmbedEditorParamsField<K extends string> = K extends EmbedEditorKind ? undefined extends EmbedEditorRegistry[K]["params"] ? {
	params?: EmbedEditorRegistry[K]["params"];
} : {
	params: EmbedEditorRegistry[K]["params"];
} : {
	params?: unknown;
};
/** presetId 가 K 로 좁혀진 세션 — K 가 그냥 string 이면 EmbedSessionInit 과 같다. */
export interface EmbedSessionFor<K extends string> {
	jwt: string;
	user: EmbedUserInfo;
	editor: {
		presetId: K;
		locale?: string;
	} & EmbedEditorParamsField<K>;
}
/** 에디터 K 의 명령 표. */
export type EmbedEditorCommands<K extends EmbedEditorKind> = EmbedEditorRegistry[K]["commands"];
/** 에디터 K 가 보내는 이벤트 — name 판별 유니온. 레지스트리에 없는 presetId 는 범용 EmbedEvent. */
export type EmbedEventFor<K extends string> = [
	K
] extends [
	EmbedEditorKind
] ? {
	[N in keyof EmbedEditorRegistry[K]["events"]]: {
		name: N;
		data: EmbedEditorRegistry[K]["events"][N];
	};
}[keyof EmbedEditorRegistry[K]["events"]] : EmbedEvent;
export interface EmbedSavedEvent {
	replyTo: string;
	/** 프리셋별 저장 결과 (template-editor: SaveTemplateResultData). */
	result: unknown;
}
export interface EmbedErrorEvent {
	/** host:save / host:command 응답이면 요청 id, 비요청 오류(init/params)면 undefined. */
	replyTo?: string;
	code: string;
	message: string;
	/** 한 코드 안에 사유가 여럿일 때의 세부 사유 (고정된 문자열). 없으면 undefined. */
	reason?: string;
}
/**
 * K 는 띄울 에디터(`session.editor.presetId`). 리터럴로 주면(`'template-editor'` 등) params / command() / onEvent 의
 * 타입이 그 에디터의 것으로 좁혀진다. string 이면(런타임에 고르는 경우) 검사 없이 통과한다.
 */
export interface EmbedClientOptions<K extends string = string> {
	iframeUrl: string;
	session: EmbedSessionFor<K>;
	container: HTMLElement;
	/** 기본: iframeUrl 에서 도출. 도출 실패 시 '*' (데모, console.warn). */
	iframeOrigin?: string;
	/** 에디터 + 문서 준비 완료 (iframe 리로드 시 다시 온다). */
	onLoaded?: () => void;
	/** 모든 client:saved — save() Promise 와 별개로 항상 호출. */
	onSaved?: (e: EmbedSavedEvent) => void;
	/** 모든 client:error — replyTo 가 없는 비요청 오류는 이 콜백으로만 전달된다. */
	onError?: (e: EmbedErrorEvent) => void;
	onCancel?: () => void;
	/** client:event — iframe 이 요청 없이 알리는 일. name/data 는 에디터가 정의한다 (EmbedEditorRegistry 의 events). */
	onEvent?: (e: EmbedEventFor<K>) => void;
	/** save() 응답 대기 시간(ms). 미지정이면 무한. */
	saveTimeoutMs?: number;
	/** command() 응답 대기 시간(ms). 미지정이면 무한. */
	commandTimeoutMs?: number;
	/**
	 * 임베드 초기화/메시지 흐름을 `[SCV]` 프리픽스로 console.info 에 남긴다 (기본 false).
	 * iframe URL 에 `scv_debug=1` 쿼리를 붙여 에디터 쪽(iframe) 로그도 함께 켠다.
	 */
	debug?: boolean;
}
export declare class EmbedSaveError extends Error {
	readonly code: string;
	readonly replyTo: string | undefined;
	constructor(code: string, message: string, replyTo?: string);
}
/**
 * command() 실패 — code: client:error.code('unsupported' / 'invalid-params' / 'command-failed' …) / 'timeout' / 'destroyed'.
 * 에디터가 더 자세한 코드를 줄 수 있다 (scv-base-editor: ScvBaseEditorErrorCode). 문장(message)이 아니라 code 로 분기한다.
 */
export declare class EmbedCommandError extends Error {
	readonly code: string;
	readonly replyTo: string | undefined;
	/** 실패한 명령의 kind. */
	readonly kind: string;
	/** 한 코드 안에 사유가 여럿일 때의 세부 사유 (고정된 문자열). 없으면 undefined. */
	readonly reason: string | undefined;
	constructor(code: string, message: string, kind: string, replyTo?: string, reason?: string);
}
/** 에디터 K 의 명령 표로 타입이 잡힌 command(). */
export type EmbedTypedCommandFn<K extends EmbedEditorKind> = <C extends keyof EmbedEditorCommands<K> & string>(kind: C, ...args: EmbedCommandArgs<EmbedEditorCommands<K>, C>) => Promise<EmbedCommandResult<EmbedEditorCommands<K>, C>>;
/** K 가 레지스트리의 에디터면 그 명령 표로, 아니면(string) 검사 없는 command(kind, args). */
export type EmbedCommandFn<K extends string> = [
	K
] extends [
	EmbedEditorKind
] ? EmbedTypedCommandFn<Extract<K, EmbedEditorKind>> : (kind: string, args?: unknown) => Promise<unknown>;
export interface EmbedClient<K extends string = string> {
	readonly iframe: HTMLIFrameElement;
	/**
	 * host:save 를 보내고 같은 id 의 client:saved 로 resolve(result) / client:error 로 reject(EmbedSaveError).
	 * destroy() 되면 대기 중인 저장은 code 'destroyed' 로 reject 된다.
	 */
	save(): Promise<unknown>;
	/**
	 * 프리셋 명령 RPC — host:command{kind, args} 를 보내고 같은 id 의 client:result 로 resolve(result) /
	 * client:error 로 reject(EmbedCommandError). iframe 이 그 kind 를 모르면 code 'unsupported' 로 reject 된다.
	 * 명령 표는 에디터마다 다르다 — EmbedEditorRegistry[K]['commands'].
	 */
	readonly command: EmbedCommandFn<K>;
	destroy(): void;
}
export declare function createEmbed<K extends string>(opts: EmbedClientOptions<K>): EmbedClient<K>;

export {
	EmbedClientOptions as EmbedClientOptionsType,
};

export {};

export as namespace Scv4Embed;
