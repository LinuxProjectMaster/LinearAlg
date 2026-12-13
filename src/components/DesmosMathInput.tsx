import React, { useEffect, useRef } from 'react';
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
  phi: '\\phi',
  alpha: '\\alpha',
  beta: '\\beta',
  gamma: '\\gamma',
  delta: '\\delta',
  inf: '\\infty',
  infty: '\\infty',
  infinity: '\\infty',
  int: '\\int_{#?}^{#?}',
  sum: '\\sum_{n=#?}^{#?}',
  sqrt: '\\sqrt{#@}',
  abs: '\\left|#0\\right|',
  ln: '\\ln\\left(#0\\right)',
  log: '\\log\\left(#0\\right)',
  sin: '\\sin\\left(#0\\right)',
  cos: '\\cos\\left(#0\\right)',
  tan: '\\tan\\left(#0\\right)',
  sec: '\\sec\\left(#0\\right)',
  csc: '\\csc\\left(#0\\right)',
  cot: '\\cot\\left(#0\\right)',
  arcsin: '\\arcsin\\left(#0\\right)',
  arccos: '\\arccos\\left(#0\\right)',
  arctan: '\\arctan\\left(#0\\right)',
  sinh: '\\sinh\\left(#0\\right)',
  cosh: '\\cosh\\left(#0\\right)',
  tanh: '\\tanh\\left(#0\\right)',
  pm: '\\pm',
  '<=': '\\le',
  '>=': '\\ge',
  '!=': '\\ne',
  '*': '\\cdot',
  dne: '\\text{DNE}',
  DNE: '\\text{DNE}',
};

const QUICK_INSERTS: { label: string; latex: string; title: string }[] = [
  { label: '∫', latex: '\\int_{#?}^{#?}#?', title: 'Definite integral (type "int")' },
  { label: '∫ dx', latex: '\\int #?\\,dx', title: 'Indefinite integral' },
  { label: '∑', latex: '\\sum_{n=#?}^{#?}#?', title: 'Summation (type "sum")' },
  { label: 'a/b', latex: '\\frac{#@}{#?}', title: 'Fraction (type "/")' },
  { label: '√', latex: '\\sqrt{#?}', title: 'Square root (type "sqrt")' },
  { label: 'π', latex: '\\pi', title: 'Pi (type "pi")' },
  { label: 'θ', latex: '\\theta', title: 'Theta (type "theta")' },
  { label: '∞', latex: '\\infty', title: 'Infinity (type "inf")' },
];

export const DesmosMathInput: React.FC<DesmosMathInputProps> = ({
  value,
  onChange,
  onSubmit,
  disabled = false,
  placeholder,
}) => {
  const mfRef = useRef<MathfieldElement | null>(null);
  const lastEmittedRef = useRef<string>(value);
  const onChangeRef = useRef(onChange);
  const onSubmitRef = useRef(onSubmit);
  onChangeRef.current = onChange;
  onSubmitRef.current = onSubmit;

  useEffect(() => {
    const mf = mfRef.current;
    if (!mf) return;

    // Merge Desmos-style inline shortcuts with MathLive defaults, removing "in" so "int" never collides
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

    // Guard against browsers/automation firing `input` even after MathLive's
    // inline-shortcut handler calls `preventDefault()` on `keydown`.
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
        </div>
      )}
    </div>
  );
};
