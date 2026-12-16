import React, { useEffect, useRef, useState } from 'react';
import 'mathlive';
import { MathfieldElement } from 'mathlive';

MathfieldElement.fontsDirectory = `${import.meta.env.BASE_URL}mathlive-fonts`;
MathfieldElement.soundsDirectory = null;

interface DesmosMathInputProps {
  value: string;
  onChange: (latex: string) => void;
  onSubmit?: () => void;
  disabled?: boolean;
  placeholder?: string;
}

const DESMOS_SHORTCUTS: Record<string, string> = {
  pi: '\\pi',
  theta: '\\theta',
  lambda: '\\lambda',
  alpha: '\\alpha',
  beta: '\\beta',
  gamma: '\\gamma',
  inf: '\\infty',
  infty: '\\infty',
  sqrt: '\\sqrt{#@}',
  abs: '\\left|#0\\right|',
  pm: '\\pm',
  '<=': '\\le',
  '>=': '\\ge',
  '!=': '\\ne',
  neq: '\\ne',
  '*': '\\cdot',
  dne: '\\text{DNE}',
  DNE: '\\text{DNE}',
  RR: '\\mathbb{R}',
};

function makeBmatrixTemplate(rows: number, cols: number): string {
  const rowStr = Array.from({ length: cols }, () => '#?').join(' & ');
  const body = Array.from({ length: rows }, () => rowStr).join(' \\\\ ');
  return `\\begin{bmatrix} ${body} \\end{bmatrix}`;
}

const QUICK_INSERTS: { label: string; latex: string; title: string }[] = [
  { label: '[2×1]', latex: makeBmatrixTemplate(2, 1), title: '2×1 column vector' },
  { label: '[3×1]', latex: makeBmatrixTemplate(3, 1), title: '3×1 column vector' },
  { label: '[4×1]', latex: makeBmatrixTemplate(4, 1), title: '4×1 column vector' },
  { label: '[2×2]', latex: makeBmatrixTemplate(2, 2), title: '2×2 matrix' },
  { label: '[3×3]', latex: makeBmatrixTemplate(3, 3), title: '3×3 matrix' },
  { label: '{ , }', latex: '\\left\\{ #?, #? \\right\\}', title: 'Set of vectors or numbers' },
  { label: 'a/b', latex: '\\frac{#@}{#?}', title: 'Fraction (type "/")' },
  { label: '√', latex: '\\sqrt{#?}', title: 'Square root (type "sqrt")' },
  { label: '≠', latex: '\\ne', title: 'Not equal (type "!=")' },
  { label: 'ℝⁿ', latex: '\\mathbb{R}^{#?}', title: 'Euclidean space R^n' },
];

export const DesmosMathInput: React.FC<DesmosMathInputProps> = ({
  value,
  onChange,
  onSubmit,
  disabled = false,
  placeholder,
}) => {
  const mfRef = useRef<MathfieldElement | null>(null);
  const lastEmittedRef = useRef<string>('');
  const onChangeRef = useRef(onChange);
  const onSubmitRef = useRef(onSubmit);
  onChangeRef.current = onChange;
  onSubmitRef.current = onSubmit;

  const [showCustomMatrix, setShowCustomMatrix] = useState(false);
  const [matRows, setMatRows] = useState(3);
  const [matCols, setMatCols] = useState(2);

  useEffect(() => {
    const mf = mfRef.current;
    if (!mf) return;

    const baseShortcuts = { ...mf.inlineShortcuts };
    delete (baseShortcuts as Record<string, unknown>)['in'];
    mf.inlineShortcuts = {
      ...baseShortcuts,
      ...DESMOS_SHORTCUTS,
    };
    mf.smartFence = true;
    mf.smartSuperscript = true;
    mf.mathVirtualKeyboardPolicy = 'manual';

    const handleInput = () => {
      lastEmittedRef.current = mf.value;
      onChangeRef.current(mf.value);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        onSubmitRef.current?.();
      }
    };

    let suppressNextInput = false;
    let suppressTimer = 0;
    const root = mf.shadowRoot;
    const onShadowKeyDown = (e: Event) => {
      const ke = e as KeyboardEvent;
      if (ke.defaultPrevented && ke.key.length === 1 && !ke.ctrlKey && !ke.metaKey && !ke.altKey) {
        suppressNextInput = true;
        window.clearTimeout(suppressTimer);
        suppressTimer = window.setTimeout(() => {
          suppressNextInput = false;
        }, 0);
      }
    };
    const onShadowInput = (e: Event) => {
      if (!suppressNextInput) return;
      suppressNextInput = false;
      window.clearTimeout(suppressTimer);
      if (e.target instanceof HTMLElement) {
        e.target.textContent = '';
      }
      e.preventDefault();
      e.stopImmediatePropagation();
    };

    mf.addEventListener('input', handleInput);
    mf.addEventListener('keydown', handleKeyDown);
    root?.addEventListener('keydown', onShadowKeyDown);
    root?.addEventListener('input', onShadowInput, { capture: true });
    return () => {
      mf.removeEventListener('input', handleInput);
      mf.removeEventListener('keydown', handleKeyDown);
      root?.removeEventListener('keydown', onShadowKeyDown);
      root?.removeEventListener('input', onShadowInput, { capture: true });
      window.clearTimeout(suppressTimer);
    };
  }, []);

  useEffect(() => {
    const mf = mfRef.current;
    if (!mf) return;
    if (value !== lastEmittedRef.current && mf.value !== value) {
      lastEmittedRef.current = value;
      mf.setValue(value, { silenceNotifications: true });
    }
  }, [value]);

  useEffect(() => {
    const mf = mfRef.current;
    if (!mf) return;
    mf.readOnly = disabled;
  }, [disabled]);

  const insertSnippet = (latex: string) => {
    const mf = mfRef.current;
    if (!mf || disabled) return;
    mf.focus();
    mf.executeCommand(['insert', latex]);
  };

  return (
    <div className="math-input-wrap">
      {React.createElement('math-field', {
        ref: mfRef,
        class: 'desmos-math-field',
        placeholder: placeholder || '',
      })}
      {!disabled && (
        <div className="quick-bar">
          {QUICK_INSERTS.map((btn) => (
            <button
              key={btn.label}
              type="button"
              className="quick-btn"
              title={btn.title}
              onMouseDown={(e) => {
                e.preventDefault();
                insertSnippet(btn.latex);
              }}
            >
              {btn.label}
            </button>
          ))}
          <button
            type="button"
            className="quick-btn"
            title="Insert custom rows × cols matrix"
            onMouseDown={(e) => {
              e.preventDefault();
              setShowCustomMatrix((s) => !s);
            }}
          >
            r×c…
          </button>
          {showCustomMatrix && (
            <span className="matrix-size-picker" onMouseDown={(e) => e.stopPropagation()}>
              <select
                aria-label="Matrix rows"
                value={matRows}
                onChange={(e) => setMatRows(Number(e.target.value))}
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
              <span>×</span>
              <select
                aria-label="Matrix columns"
                value={matCols}
                onChange={(e) => setMatCols(Number(e.target.value))}
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
              <button
                type="button"
                className="quick-btn"
                onMouseDown={(e) => {
                  e.preventDefault();
                  insertSnippet(makeBmatrixTemplate(matRows, matCols));
                  setShowCustomMatrix(false);
                }}
              >
                Insert
              </button>
            </span>
          )}
        </div>
      )}
    </div>
  );
};
