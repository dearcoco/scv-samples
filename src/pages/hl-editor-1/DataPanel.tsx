// 검수용 에디터 1 의 데이터 탭 — 문서의 데이터 필드(텍스트 · QR · 이미지)를 보고 고친다.
// 목록은 state.fields (fields.changed 로 갱신)에서 읽고, 바꿀 때는 필드를 id 로 가리키는 명령을 보낸다.
// 필드를 만드는 것은 인자 없는 명령이다 — 캔버스에서 텍스트 · QR · 프레임을 고른 뒤 누른다 (활성 상태는 state.commands).
import { useEffect, useState } from 'react';
import type { EmbedClient, ScvBaseEditorActionCommand, ScvBaseEditorFieldKind, ScvBaseEditorState } from '../../sdk/loadSdk.js';

type Embed = EmbedClient<'scv-base-editor'>;

export interface DataPanelProps {
    readonly state: ScvBaseEditorState | null;
    readonly run: (label: string, fn: (embed: Embed) => Promise<unknown>) => void;
}

const btn = 'px-2 py-1 text-xs rounded border border-slate-300 bg-white text-slate-800 font-normal hover:bg-slate-100 '
    + 'disabled:opacity-40 disabled:hover:bg-white';

const ADD_BUTTONS: readonly { command: ScvBaseEditorActionCommand; label: string }[] = [
    { command: 'data.addField', label: '+ 텍스트 필드' },
    { command: 'data.addFieldWithSelection', label: '+ 블록만' },
    { command: 'data.addQrField', label: '+ QR 필드' },
    { command: 'data.addImageField', label: '+ 이미지 필드' },
];

/** 에디터 값이 바뀌면 따라가고, Enter 나 포커스를 잃을 때 한 번만 보낸다. */
function TextField(props: { value: string; placeholder?: string; onCommit: (value: string) => void; testId?: string }) {
    const [text, setText] = useState(props.value);
    useEffect(() => setText(props.value), [props.value]);
    const commit = () => { if (text !== props.value) props.onCommit(text); };
    return (
        <input
            value={text} placeholder={props.placeholder} data-testid={props.testId}
            className="min-w-0 flex-1 text-xs" style={{ padding: '2px 6px', marginRight: 0 }}
            onChange={(e) => setText(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => { if (e.key === 'Enter') commit(); }}
        />
    );
}

interface Row { id: string; key: string; label?: string; pageIdx: number; value: string }

export function DataPanel({ state, run }: DataPanelProps) {
    const fields = state?.fields;
    const groups: readonly { kind: ScvBaseEditorFieldKind; title: string; rows: Row[] }[] = [
        { kind: 'text', title: '텍스트', rows: (fields?.text ?? []).map(f => ({ ...f, value: f.text })) },
        { kind: 'qr', title: 'QR', rows: (fields?.qr ?? []).map(f => ({ ...f, value: f.code })) },
        { kind: 'image', title: '이미지 (URL)', rows: (fields?.image ?? []).map(f => ({ ...f, value: f.url })) },
    ];
    const total = groups.reduce((n, g) => n + g.rows.length, 0);

    return (
        <>
            <div className="flex flex-col gap-1 border-b border-slate-200 p-2">
                <div className="flex flex-wrap gap-1">
                    {ADD_BUTTONS.map(b => (
                        <button
                            key={b.command} className={btn} disabled={state?.commands[b.command] !== true}
                            onClick={() => run(b.command, e => e.command(b.command))}
                        >{b.label}</button>
                    ))}
                </div>
                <label>
                    <input
                        type="checkbox" className="mr-1" disabled={!state} checked={state?.view.fieldBlocks ?? false} data-testid="hl-field-blocks"
                        onChange={(e) => {
                            const visible = e.target.checked;
                            run(`view.setFieldBlocks ${visible}`, embed => embed.command('view.setFieldBlocks', { visible }));
                        }}
                    />
                    캔버스에 필드 영역 표시
                </label>
                <div className="text-slate-500">텍스트 · QR · 이미지가 든 프레임을 고른 뒤 필드로 만든다</div>
            </div>
            <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-auto p-2" data-testid="hl-fields">
                {state && total === 0 && <div className="text-slate-500">필드가 없습니다</div>}
                {groups.filter(g => g.rows.length > 0).map(g => (
                    <div key={g.kind} className="flex flex-col gap-2">
                        <strong>{g.title}</strong>
                        {g.rows.map(f => (
                            <div key={f.id} className="flex flex-col gap-1 rounded border border-slate-200 p-1" data-testid={`hl-field-${g.kind}`}>
                                <div className="flex items-center gap-1">
                                    <TextField
                                        value={f.key} placeholder="key"
                                        onCommit={(key) => run(`fields.rename ${f.key} → ${key}`,
                                            e => e.command('fields.rename', { fieldKind: g.kind, id: f.id, key }))}
                                    />
                                    <span className="text-slate-500">p{f.pageIdx + 1}</span>
                                    <button
                                        className={btn}
                                        onClick={() => run(`fields.delete ${f.key}`, e => e.command('fields.delete', { fieldKind: g.kind, id: f.id }))}
                                    >삭제</button>
                                </div>
                                <div className="flex">
                                    <TextField
                                        value={f.value} placeholder="값" testId="hl-field-value"
                                        onCommit={(value) => run(`fields.setValue ${f.key}`,
                                            e => e.command('fields.setValue', { fieldKind: g.kind, id: f.id, value }))}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                ))}
            </div>
        </>
    );
}
