import { defaultKeymap, history, historyKeymap, insertNewlineAndIndent } from '@codemirror/commands';
import { bracketMatching, indentUnit } from '@codemirror/language';
import { Compartment, EditorState, Prec, StateEffect, StateField } from '@codemirror/state';
import { Decoration, EditorView, keymap, lineNumbers, type DecorationSet } from '@codemirror/view';
import { useEffect, useImperativeHandle, useRef, type Ref } from 'react';
import type { CodeKind } from '../engines/index.ts';
import { editorColors, languageOf } from './highlight.ts';

export type EditorHandle = { insert(text: string): void; set(code: string): void };
type Mark = { line: number; kind: 'active' | 'error' } | null;

const setMark = StateEffect.define<Mark>();
const markField = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(marks, tr) {
    marks = marks.map(tr.changes);
    for (const effect of tr.effects) {
      if (!effect.is(setMark)) continue;
      const mark = effect.value;
      marks = mark && mark.line <= tr.state.doc.lines
        ? Decoration.set([Decoration.line({ class: `line-${mark.kind}` }).range(tr.state.doc.line(mark.line).from)])
        : Decoration.none;
    }
    return marks;
  },
  provide: (field) => EditorView.decorations.from(field),
});

type Props = {
  language: CodeKind; initial: string; mark?: Mark; readOnly?: boolean; label: string;
  onChange: (code: string) => void; onRun: () => void; onFocus?: (focused: boolean) => void; ref?: Ref<EditorHandle>;
};

export function Editor({ language, initial, mark = null, readOnly = false, label, onChange, onRun, onFocus, ref }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView>(null);
  /** متن فعلی؛ وقتی کاربر به قدم قبلی می‌رود و برمی‌گردد، ویرایشگر با همین دوباره ساخته می‌شود */
  const text = useRef(initial);
  const lock = useRef(new Compartment());
  const latest = useRef({ onChange, onRun, onFocus });
  latest.current = { onChange, onRun, onFocus };

  useEffect(() => {
    const editor = new EditorView({
      parent: host.current!,
      state: EditorState.create({
        doc: text.current,
        extensions: [
          Prec.highest(keymap.of([{ key: 'Mod-Enter', run: () => { latest.current.onRun(); return true; } }])),
          lineNumbers(), history(), bracketMatching(), indentUnit.of(language === 'html' || language === 'css' ? '  ' : '    '),
          keymap.of([{ key: 'Enter', run: insertNewlineAndIndent }, ...defaultKeymap, ...historyKeymap]),
          languageOf(language), editorColors, markField,
          lock.current.of(EditorState.readOnly.of(readOnly)),
          EditorView.contentAttributes.of({ 'aria-label': label, dir: 'ltr', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false' }),
          EditorView.updateListener.of((update) => {
            if (update.docChanged) latest.current.onChange(text.current = update.state.doc.toString());
            if (update.focusChanged) latest.current.onFocus?.(update.view.hasFocus);
          }),
        ],
      }),
    });
    view.current = editor;
    return () => { editor.destroy(); latest.current.onFocus?.(false); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { view.current?.dispatch({ effects: setMark.of(mark) }); }, [mark?.line, mark?.kind]);
  useEffect(() => { view.current?.dispatch({ effects: lock.current.reconfigure(EditorState.readOnly.of(readOnly)) }); }, [readOnly]);

  useImperativeHandle(ref, () => ({
    insert(text) {
      const editor = view.current!;
      editor.dispatch(editor.state.replaceSelection(text), { scrollIntoView: true });
      editor.focus();
    },
    set(code) {
      const editor = view.current!;
      editor.dispatch({ changes: { from: 0, to: editor.state.doc.length, insert: code } });
    },
  }), []);

  return <div ref={host} dir="ltr" />;
}
