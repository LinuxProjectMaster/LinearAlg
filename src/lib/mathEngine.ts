import { ComputeEngine, type Expression } from '@cortex-js/compute-engine';
import type { AnswerKind, QuestionPart } from '../types/question';

const ce = new ComputeEngine();

export interface GradeResult {
  correct: boolean;
  missingConstant?: boolean;
  message?: string;
}

const CONTINUOUS_SAMPLE_POINTS = [
  0.37, 0.71, 1.13, 1.49, -0.43,
  2.31, 3.17, 4.53, 5.29, 7.11,
  8.23, 10.41, 13.7, -8.23, -10.41,
  -1.37, -2.61, 0.19, 0.89, 1.83,
];

const INTEGER_SAMPLE_POINTS = [1, 2, 3, 4, 5, 6, 7];

export function normalizeLatex(raw: string): string {
  let s = raw.trim();
  // Remove formatting noise
  s = s.replace(/\\displaystyle/g, '');
  s = s.replace(/\\left/g, '').replace(/\\right/g, '');
  s = s.replace(/\\[,;:!]/g, ' ');
  s = s.replace(/\\text\{([^}]*)\}/g, '$1');
  s = s.replace(/\\mathrm\{([^}]*)\}/g, '$1');
  s = s.replace(/\\operatorname\{([^}]*)\}/g, '\\$1');
  // Normalize inverse trig / hyperbolic notations
  s = s.replace(/\\arcsinh/g, '\\operatorname{arcsinh}');
  s = s.replace(/\\arccosh/g, '\\operatorname{arccosh}');
  s = s.replace(/\\arctanh/g, '\\operatorname{arctanh}');
  // Normalize |...| inside \ln|...| -> \ln(|...|) so Compute Engine doesn't misparse
  s = s.replace(/\\ln\s*\|([^|]+)\|/g, '\\ln(\\left|$1\\right|)');
  s = s.replace(/\\log\s*\|([^|]+)\|/g, '\\ln(\\left|$1\\right|)');
  // Normalize \ln x without parens when followed by space/end
  return s.trim();
}

function isDne(s: string): boolean {
  const cleaned = s.replace(/\\text\{|\}|\\mathrm\{|\s+/g, '').toLowerCase();
  return cleaned === 'dne' || cleaned === 'doesnotexist';
}

function toRealNumber(expr: Expression): number | null {
  try {
    const num = expr.N();
    const val = num.valueOf();
    if (typeof val === 'number' && Number.isFinite(val)) return val;
    if (val && typeof val === 'object' && 're' in val && 'im' in val) {
      const re = Number((val as { re: number; im: number }).re);
      const im = Number((val as { re: number; im: number }).im);
      if (Number.isFinite(re) && Number.isFinite(im) && Math.abs(im) < 1e-8) {
        return re;
      }
    }
  } catch {
    return null;
  }
  return null;
}

function evalAt(expr: Expression, bindings: Record<string, number>): number | null {
  try {
    const sub = expr.subs(bindings);
    return toRealNumber(sub);
  } catch {
    return null;
  }
}

function extractFreeSymbols(expr: Expression): string[] {
  const syms = new Set<string>();
  const reserved = new Set(['Pi', 'ExponentialE', 'ImaginaryUnit', 'PositiveInfinity', 'NegativeInfinity', 'Infinity', 'True', 'False']);
  function walk(node: unknown) {
    if (typeof node === 'string') {
      if (!reserved.has(node) && /^[a-zA-Z]/.test(node)) syms.add(node);
      return;
    }
    if (Array.isArray(node)) {
      // Skip operator head at index 0
      for (let i = 1; i < node.length; i++) walk(node[i]);
    }
  }
  walk(expr.json);
  return Array.from(syms);
}

function isInfinityLatex(raw: string): 'pos' | 'neg' | null {
  const s = normalizeLatex(raw).replace(/\s+/g, '');
  if (s === '\\infty' || s === '+\\infty' || s === 'inf' || s === '+inf' || s === 'infty') return 'pos';
  if (s === '-\\infty' || s === '-inf' || s === '-infty') return 'neg';
  return null;
}

function expressionsEquivalent(userExpr: Expression, expExpr: Expression, varsHint?: string[]): boolean {
  // 0. Check exact infinities
  const uInf = isInfinityLatex(userExpr.latex);
  const eInf = isInfinityLatex(expExpr.latex);
  if (uInf || eInf) {
    return uInf !== null && uInf === eInf;
  }

  // 1. Symbolic difference simplification
  try {
    const diff = ce.box(['Subtract', userExpr, expExpr]).simplify();
    if (diff.isSame(ce.Zero) || diff.latex === '0') return true;
  } catch {
    // fall through to numerical check
  }

  // 2. Collect free variables
  const vars = varsHint && varsHint.length > 0
    ? varsHint
    : Array.from(new Set([...extractFreeSymbols(userExpr), ...extractFreeSymbols(expExpr)]))
        .filter((v) => v !== 'e' && v !== 'i');

  if (vars.length === 0) {
    const uVal = toRealNumber(userExpr);
    const eVal = toRealNumber(expExpr);
    if (uVal !== null && eVal !== null) {
      const scale = Math.max(1, Math.abs(eVal));
      return Math.abs(uVal - eVal) <= 1e-7 * scale;
    }
    return false;
  }

  // 3. Numerical sampling over domain points
  const usesIntegerN = vars.length === 1 && (vars[0] === 'n' || vars[0] === 'k');
  const pool = usesIntegerN ? INTEGER_SAMPLE_POINTS : CONTINUOUS_SAMPLE_POINTS;

  let matches = 0;
  for (let idx = 0; idx < pool.length && matches < 5; idx++) {
    const bindings: Record<string, number> = {};
    vars.forEach((v, vi) => {
      if (v === 'n' || v === 'k') {
        bindings[v] = INTEGER_SAMPLE_POINTS[(idx + vi) % INTEGER_SAMPLE_POINTS.length];
      } else {
        bindings[v] = pool[(idx + vi * 3) % pool.length];
      }
    });

    const uVal = evalAt(userExpr, bindings);
    const eVal = evalAt(expExpr, bindings);
    if (uVal === null || eVal === null) continue;

    const scale = Math.max(1, Math.abs(eVal));
    if (Math.abs(uVal - eVal) > 1e-5 * scale) {
      return false;
    }
    matches++;
  }

  return matches >= 3;
}

function hasConstantOfIntegration(rawLatex: string): boolean {
  const s = normalizeLatex(rawLatex);
  return /(?:^|[+\-\s])[Cc](?:\s|$)/.test(s) || /(?:^|[+\-\s])\\?[Cc]$/.test(s);
}

function stripIntegrationConstant(expr: Expression): Expression {
  return expr.subs({ C: 0, c: 0 });
}

function checkAntiderivative(userRaw: string, expRaw: string, requireConstant: boolean, varsHint?: string[]): GradeResult {
  const uParsed = ce.parse(normalizeLatex(userRaw));
  const eParsed = ce.parse(normalizeLatex(expRaw));

  const uStripped = stripIntegrationConstant(uParsed);
  const eStripped = stripIntegrationConstant(eParsed);

  const vars = varsHint && varsHint.length > 0
    ? varsHint
    : Array.from(new Set([...extractFreeSymbols(uStripped), ...extractFreeSymbols(eStripped)]))
        .filter((v) => v !== 'e' && v !== 'i');

  if (vars.length === 0) {
    return { correct: expressionsEquivalent(uStripped, eStripped, varsHint) };
  }

  // Check that uStripped - eStripped is constant across sample points
  const diffs: number[] = [];
  for (let idx = 0; idx < CONTINUOUS_SAMPLE_POINTS.length && diffs.length < 6; idx++) {
    const bindings: Record<string, number> = {};
    vars.forEach((v, vi) => {
      bindings[v] = CONTINUOUS_SAMPLE_POINTS[(idx + vi * 3) % CONTINUOUS_SAMPLE_POINTS.length];
    });
    const uVal = evalAt(uStripped, bindings);
    const eVal = evalAt(eStripped, bindings);
    if (uVal === null || eVal === null) continue;
    diffs.push(uVal - eVal);
  }

  if (diffs.length < 3) {
    return { correct: false, message: 'Could not evaluate expression in domain.' };
  }

  const baseDiff = diffs[0];
  const scale = Math.max(1, Math.abs(baseDiff));
  const isConstDiff = diffs.every((d) => Math.abs(d - baseDiff) <= 1e-5 * scale);

  if (!isConstDiff) {
    return { correct: false };
  }

  if (requireConstant && !hasConstantOfIntegration(userRaw)) {
    return {
      correct: false,
      missingConstant: true,
      message: 'Your antiderivative matches — remember + C.',
    };
  }

  return { correct: true };
}

// Composite Simpson numerical integrator for arbitrary boxed integrand
function simpsonIntegrate(integrand: Expression, varName: string, a: number, b: number, n = 100): number | null {
  if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
  if (Math.abs(a - b) < 1e-12) return 0;
  const h = (b - a) / n;
  let sum = 0;
  for (let i = 0; i <= n; i++) {
    const x = a + i * h;
    // Slight nudge off endpoints if integrable singularity
    const safeX = i === 0 ? a + h * 1e-4 : i === n ? b - h * 1e-4 : x;
    const fx = evalAt(integrand, { [varName]: safeX });
    if (fx === null) return null;
    const weight = i === 0 || i === n ? 1 : i % 2 === 1 ? 4 : 2;
    sum += weight * fx;
  }
  return (h / 3) * sum;
}

function evaluateIntegralTree(node: unknown): { hasIntegral: boolean; value: number | null; isConstantIntegrand: boolean } {
  if (typeof node === 'number') return { hasIntegral: false, value: node, isConstantIntegrand: true };
  if (typeof node === 'string') {
    const val = toRealNumber(ce.box(node));
    return { hasIntegral: false, value: val, isConstantIntegrand: true };
  }
  if (!Array.isArray(node)) return { hasIntegral: false, value: null, isConstantIntegrand: true };

  const [head, ...args] = node;
  if (head === 'Integrate') {
    // ["Integrate", ["Function", body, varName] | body, ["Limits", varName, low, high]]
    const fnArg = args[0];
    const limArg = args[1];
    let bodyJson: unknown = fnArg;
    let varName = 'x';
    if (Array.isArray(fnArg) && fnArg[0] === 'Function') {
      bodyJson = fnArg[1];
      if (typeof fnArg[2] === 'string') varName = fnArg[2];
    }
    if (!Array.isArray(limArg) || limArg[0] !== 'Limits') {
      return { hasIntegral: true, value: null, isConstantIntegrand: false };
    }
    if (typeof limArg[1] === 'string') varName = limArg[1];
    const low = toRealNumber(ce.box(limArg[2] as never));
    const high = toRealNumber(ce.box(limArg[3] as never));
    if (low === null || high === null) {
      return { hasIntegral: true, value: null, isConstantIntegrand: false };
    }
    const bodyBox = ce.box(bodyJson as never);
    // Check if integrand depends on varName
    const freeVars = extractFreeSymbols(bodyBox);
    const isConst = !freeVars.includes(varName);
    const val = simpsonIntegrate(bodyBox, varName, low, high);
    return { hasIntegral: true, value: val, isConstantIntegrand: isConst };
  }

  if (head === 'Add' || head === 'Multiply' || head === 'Negate' || head === 'Subtract' || head === 'Divide') {
    let anyInt = false;
    let allConst = true;
    const childVals: number[] = [];
    for (const arg of args) {
      const res = evaluateIntegralTree(arg);
      if (res.hasIntegral) anyInt = true;
      if (!res.isConstantIntegrand) allConst = false;
      if (res.value === null) return { hasIntegral: anyInt, value: null, isConstantIntegrand: allConst };
      childVals.push(res.value);
    }
    let combined = 0;
    if (head === 'Add') combined = childVals.reduce((a, b) => a + b, 0);
    else if (head === 'Multiply') combined = childVals.reduce((a, b) => a * b, 1);
    else if (head === 'Negate') combined = -childVals[0];
    else if (head === 'Subtract') combined = childVals[0] - childVals[1];
    else if (head === 'Divide') combined = childVals[1] === 0 ? NaN : childVals[0] / childVals[1];
    return {
      hasIntegral: anyInt,
      value: Number.isFinite(combined) ? combined : null,
      isConstantIntegrand: allConst,
    };
  }

  const val = toRealNumber(ce.box(node as never));
  return { hasIntegral: false, value: val, isConstantIntegrand: true };
}

function checkIntegralExpr(userRaw: string, expRaw: string): GradeResult {
  const uNorm = normalizeLatex(userRaw);
  const eNorm = normalizeLatex(expRaw);
  if (!uNorm.includes('\\int')) {
    return { correct: false, message: 'Enter an integral expression (use "int" or ∫).' };
  }
  const uParsed = ce.parse(uNorm);
  const eParsed = ce.parse(eNorm);

  const uRes = evaluateIntegralTree(uParsed.json);
  const eRes = evaluateIntegralTree(eParsed.json);

  if (!uRes.hasIntegral) {
    return { correct: false, message: 'Enter an integral expression.' };
  }
  if (uRes.value === null || eRes.value === null) {
    // Fallback to structural equivalence
    return { correct: expressionsEquivalent(uParsed, eParsed) };
  }
  if (!eRes.isConstantIntegrand && uRes.isConstantIntegrand) {
    return { correct: false, message: 'Set up the integral with a variable integrand, not a constant.' };
  }
  const scale = Math.max(1, Math.abs(eRes.value));
  const ok = Math.abs(uRes.value - eRes.value) <= 1e-4 * scale;
  return { correct: ok };
}

function splitTopLevelCommas(inner: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let cur = '';
  for (let i = 0; i < inner.length; i++) {
    const ch = inner[i];
    if (ch === '(' || ch === '[' || ch === '{') depth++;
    else if (ch === ')' || ch === ']' || ch === '}') depth = Math.max(0, depth - 1);
    if (ch === ',' && depth === 0) {
      parts.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  if (cur.trim()) parts.push(cur.trim());
  return parts;
}

function checkTuple(userRaw: string, expRaw: string): GradeResult {
  const uNorm = normalizeLatex(userRaw).replace(/^\((.*)\)$/, '$1').trim();
  const eNorm = normalizeLatex(expRaw).replace(/^\((.*)\)$/, '$1').trim();
  const uParts = splitTopLevelCommas(uNorm);
  const eParts = splitTopLevelCommas(eNorm);
  if (uParts.length !== eParts.length) return { correct: false };
  for (let i = 0; i < eParts.length; i++) {
    if (!expressionsEquivalent(ce.parse(uParts[i]), ce.parse(eParts[i]))) {
      return { correct: false };
    }
  }
  return { correct: true };
}

function parseInterval(raw: string): { left: string; right: string; a: string; b: string } | null {
  const s = normalizeLatex(raw).trim();
  const m = s.match(/^([(\[])(.+)([)\]])$/);
  if (!m) return null;
  const parts = splitTopLevelCommas(m[2]);
  if (parts.length !== 2) return null;
  return { left: m[1], right: m[3], a: parts[0], b: parts[1] };
}

function endpointEqual(aRaw: string, bRaw: string): boolean {
  const na = aRaw.replace(/\s+/g, '').replace(/\\infty/g, 'inf').replace(/\+inf/g, 'inf');
  const nb = bRaw.replace(/\s+/g, '').replace(/\\infty/g, 'inf').replace(/\+inf/g, 'inf');
  if ((na === 'inf' || na === '-inf') && (nb === 'inf' || nb === '-inf')) {
    return na === nb;
  }
  if (na === 'inf' || na === '-inf' || nb === 'inf' || nb === '-inf') return false;
  return expressionsEquivalent(ce.parse(aRaw), ce.parse(bRaw));
}

function checkInterval(userRaw: string, expRaw: string): GradeResult {
  const uInt = parseInterval(userRaw);
  const eInt = parseInterval(expRaw);
  if (!uInt || !eInt) {
    return { correct: false, message: 'Use interval notation like (-1, 1] or (-\\infty, \\infty).' };
  }
  const ok =
    uInt.left === eInt.left &&
    uInt.right === eInt.right &&
    endpointEqual(uInt.a, eInt.a) &&
    endpointEqual(uInt.b, eInt.b);
  return { correct: ok };
}

function parseInequalityOrEq(raw: string): { lhs: string; op: string; rhs: string } | null {
  const s = normalizeLatex(raw).trim();
  const ops = ['\\le', '\\ge', '<=', '>=', '<', '>', '='];
  for (const op of ops) {
    const idx = s.indexOf(op);
    if (idx !== -1) {
      const lhs = s.slice(0, idx).trim();
      const rhs = s.slice(idx + op.length).trim();
      const normOp = op === '<=' ? '\\le' : op === '>=' ? '\\ge' : op;
      return { lhs, op: normOp, rhs };
    }
  }
  return null;
}

function flipOp(op: string): string {
  if (op === '<') return '>';
  if (op === '>') return '<';
  if (op === '\\le') return '\\ge';
  if (op === '\\ge') return '\\le';
  return op;
}

function checkEquation(userRaw: string, expRaw: string, varsHint?: string[]): GradeResult {
  const uParsed = parseInequalityOrEq(userRaw);
  const eParsed = parseInequalityOrEq(expRaw);
  if (!uParsed || !eParsed) {
    return { correct: false, message: 'Enter an equation or inequality.' };
  }

  // Handle flipped inequality e.g. 1 < p vs p > 1
  if (uParsed.op !== eParsed.op) {
    if (uParsed.op === flipOp(eParsed.op)) {
      return checkEquation(`${uParsed.rhs} ${eParsed.op} ${uParsed.lhs}`, expRaw, varsHint);
    }
    return { correct: false };
  }

  const uDiff = ce.parse(`(${uParsed.lhs}) - (${uParsed.rhs})`);
  const eDiff = ce.parse(`(${eParsed.lhs}) - (${eParsed.rhs})`);

  if (expressionsEquivalent(uDiff, eDiff, varsHint)) return { correct: true };
  if (uParsed.op === '=' && expressionsEquivalent(ce.box(['Negate', uDiff]), eDiff, varsHint)) {
    return { correct: true };
  }
  // Allow positive constant scale (and negative scale only for '=')
  const vars = varsHint && varsHint.length > 0
    ? varsHint
    : Array.from(new Set([...extractFreeSymbols(uDiff), ...extractFreeSymbols(eDiff)])).filter((v) => v !== 'e' && v !== 'i');
  if (vars.length > 0) {
    const ratios: number[] = [];
    for (let idx = 0; idx < CONTINUOUS_SAMPLE_POINTS.length && ratios.length < 5; idx++) {
      const bindings: Record<string, number> = {};
      vars.forEach((v, vi) => {
        bindings[v] = CONTINUOUS_SAMPLE_POINTS[(idx + vi * 3) % CONTINUOUS_SAMPLE_POINTS.length];
      });
      const uv = evalAt(uDiff, bindings);
      const ev = evalAt(eDiff, bindings);
      if (uv === null || ev === null || Math.abs(ev) < 1e-8) continue;
      ratios.push(uv / ev);
    }
    if (ratios.length >= 3 && Math.abs(ratios[0]) > 1e-8) {
      const base = ratios[0];
      if (uParsed.op !== '=' && base < 0) return { correct: false };
      if (ratios.every((r) => Math.abs(r - base) <= 1e-5 * Math.abs(base))) {
        return { correct: true };
      }
    }
  }
  return { correct: false };
}

export function gradePart(part: QuestionPart, rawUserInput: string): GradeResult {
  const userInput = rawUserInput.trim();
  if (!userInput) {
    return { correct: false, message: 'Enter an answer first.' };
  }

  const expectedList = Array.isArray(part.answer) ? part.answer : [part.answer];

  if (part.kind === 'choice') {
    return { correct: expectedList.includes(userInput) };
  }

  if (part.kind === 'multi_choice') {
    const uSet = new Set(userInput.split(',').map((s) => s.trim()).filter(Boolean));
    const eSet = new Set(expectedList);
    return { correct: uSet.size === eSet.size && [...eSet].every((x) => uSet.has(x)) };
  }

  // Handle DNE directly
  if (isDne(userInput)) {
    return { correct: expectedList.some((e) => isDne(e)) };
  }
  if (expectedList.every((e) => isDne(e))) {
    return { correct: false };
  }

  for (const exp of expectedList) {
    let res: GradeResult = { correct: false };
    switch (part.kind as AnswerKind) {
      case 'numeric': {
        const uVal = toRealNumber(ce.parse(normalizeLatex(userInput)));
        const eVal = toRealNumber(ce.parse(normalizeLatex(exp)));
        if (uVal !== null && eVal !== null) {
          const tol = part.tolerance ?? 1e-3;
          res = { correct: Math.abs(uVal - eVal) <= tol };
        }
        break;
      }
      case 'antiderivative': {
        res = checkAntiderivative(userInput, exp, part.requireConstant ?? true, part.variables);
        break;
      }
      case 'integral_expr': {
        res = checkIntegralExpr(userInput, exp);
        break;
      }
      case 'tuple': {
        res = checkTuple(userInput, exp);
        break;
      }
      case 'interval': {
        res = checkInterval(userInput, exp);
        break;
      }
      case 'equation': {
        res = checkEquation(userInput, exp, part.variables);
        break;
      }
      case 'expression':
      default: {
        const uParsed = ce.parse(normalizeLatex(userInput));
        const eParsed = ce.parse(normalizeLatex(exp));
        res = { correct: expressionsEquivalent(uParsed, eParsed, part.variables) };
        break;
      }
    }
    if (res.correct) return res;
    if (res.missingConstant) return res;
  }

  return { correct: false };
}
