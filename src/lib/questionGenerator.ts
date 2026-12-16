import type { Question } from '../types/question';

function randChoice<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

type GeneratorFn = (base: Question) => Question;

const GENERATORS: Record<string, GeneratorFn> = {
  // Parameterized 2x2 determinant via row operations
  'notes-5.2-rowops': (q) => {
    const detVal = randChoice([2, 3, -4, 5, -6]);
    const scale = randChoice([2, 3, -2]);
    const newDet = -scale * detVal;
    return {
      ...q,
      prompt: `Suppose $\\det\\begin{bmatrix} a & b & c \\\\ d & e & f \\\\ g & h & i \\end{bmatrix} = ${detVal}$. Find $\\det\\begin{bmatrix} g & h & i \\\\ ${scale}d + g & ${scale}e + h & ${scale}f + i \\\\ a & b & c \\end{bmatrix}$.`,
      parts: [{ ...q.parts[0], answer: `${newDet}` }],
      hint: `Swap $R_1 \\leftrightarrow R_3$ (multiplies det by $-1$), scale $R_2$ by $${scale}$, and add $R_1$ to $R_2$ (no change).`,
      solution: `Row swap negates det ($-${detVal}$), scaling $R_2$ by $${scale}$ multiplies by $${scale}$ ($${newDet}$), and $R_1 + R_2 \\to R_2$ leaves det unchanged: $${newDet}$.`,
    };
  },
  // Parameterized 2x2 orthogonal projection
  'notes-8.2-proj-vec': (q) => {
    const c = randChoice([1, 2, 3, -1, -2]);
    // v = [1, 2]^T (norm^2 = 5), u = [c*1 + 2, c*2 - 1]^T so (u·v)/5 = c
    const u1 = c + 2;
    const u2 = 2 * c - 1;
    return {
      ...q,
      prompt: `Find $\\operatorname{proj}_{\\vec{v}}\\vec{u}$ for $\\vec{u} = \\begin{bmatrix} ${u1} \\\\ ${u2} \\end{bmatrix}$ and $\\vec{v} = \\begin{bmatrix} 1 \\\\ 2 \\end{bmatrix}$.`,
      parts: [{ ...q.parts[0], answer: `\\begin{bmatrix} ${c} \\\\ ${2 * c} \\end{bmatrix}` }],
      hint: `Compute $\\operatorname{proj}_{\\vec{v}}\\vec{u} = \\frac{\\vec{u} \\cdot \\vec{v}}{\\vec{v} \\cdot \\vec{v}} \\vec{v}$. Note $\\|\\vec{v}\\|^2 = 5$.`,
      solution: `$\\vec{u}\\cdot\\vec{v} = ${u1}(1) + ${u2}(2) = ${5 * c}$ and $\\|\\vec{v}\\|^2 = 5$, so $\\operatorname{proj}_{\\vec{v}}\\vec{u} = ${c}\\begin{bmatrix}1\\\\2\\end{bmatrix} = \\begin{bmatrix}${c}\\\\${2 * c}\\end{bmatrix}$.`,
    };
  },
  // Parameterized 2x2 quadratic form evaluation
  'notes-11.1-eval': (q) => {
    const a = randChoice([2, 3, 4, 5]);
    const b = randChoice([1, -1, 2]);
    const d = randChoice([-2, 1, 3]);
    const x1 = randChoice([1, 2, -1]);
    const x2 = randChoice([1, -1, 2]);
    const val = a * x1 * x1 + 2 * b * x1 * x2 + d * x2 * x2;
    return {
      ...q,
      prompt: `Let $B = \\begin{bmatrix} ${a} & ${b} \\\\ ${b} & ${d} \\end{bmatrix}$. Evaluate the quadratic form $Q(\\vec{x}) = \\vec{x}^T B \\vec{x}$ at $\\vec{x} = \\begin{bmatrix} ${x1} \\\\ ${x2} \\end{bmatrix}$.`,
      parts: [{ ...q.parts[0], answer: `${val}` }],
      hint: `$Q(\\vec{x}) = ${a}x_1^2 + ${2 * b}x_1 x_2 + (${d})x_2^2$.`,
      solution: `$Q(\\vec{x}) = ${a}(${x1})^2 + 2(${b})(${x1})(${x2}) + (${d})(${x2})^2 = ${val}$.`,
    };
  },
};

export function instantiateQuestion(q: Question): Question {
  const gen = GENERATORS[q.id];
  return gen ? gen(q) : q;
}
