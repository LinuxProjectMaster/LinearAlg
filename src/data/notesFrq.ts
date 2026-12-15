import type { NotesFrqItem } from '../lib/frqGrader';

export const NOTES_FRQ_ITEMS: NotesFrqItem[] = [
  // ===== EXAM 1: 6.3, 7.1-7.4, 7.7 =====
  {
    id: 'frq-6.3-shell',
    section: '6.3',
    group: 'Exam 1',
    title: 'Cylindrical Shells',
    notesPages: 'pp. 1–2',
    examplePrompt:
      'Find the volume obtained by rotating the region bounded by $y = 6 - x$ and $y = 3x + 2$ ($x \\ge 0$) about the $y$-axis.',
    keyPoints: [
      {
        label: 'Use Shell Method: $V = \\int_a^b 2\\pi(\\text{radius})(\\text{height})\\,dx$',
        patterns: ['shell', '2\\s*pi', '2π', 'circumference', 'radius.*height'],
      },
      {
        label: 'Find intersection bounds and set radius $= x$, height $= \\text{top} - \\text{bottom}$',
        patterns: ['intersect', 'bound', 'limit', 'top.*bottom', 'upper.*lower', 'radius\\s*=?\\s*x', 'height'],
      },
    ],
    generalApproach:
      'Use the **Shell Method**: find where the curves intersect to get bounds $[a, b]$, take vertical slices parallel to the $y$-axis with radius $x$ and height $(\\text{top} - \\text{bottom})$, and integrate $V = \\int_a^b 2\\pi x(f(x) - g(x))\\,dx$.',
  },
  {
    id: 'frq-6.3-washer',
    section: '6.3',
    group: 'Exam 1',
    title: 'Washer / Disk Method',
    notesPages: 'pp. 1, 3',
    examplePrompt:
      'Find the volume obtained by rotating the region between $y = 4 - x^2$ and $y = 2$ ($x \\ge 0$) about the $x$-axis.',
    keyPoints: [
      {
        label: 'Use Washer Method: $V = \\pi \\int_a^b (R^2 - r^2)\\,dx$',
        patterns: ['washer', 'disk', 'r\\^2\\s*-\\s*r', 'outer.*inner', 'pi\\s*int', 'π'],
      },
      {
        label: 'Find outer radius $R$ and inner radius $r$ (distance from axis) and intersection bounds',
        patterns: ['outer', 'inner', 'radius', 'radii', 'intersect', 'bound', 'limit'],
      },
    ],
    generalApproach:
      'Use the **Washer Method** (slices perpendicular to the axis of rotation): find intersection bounds $[a, b]$, identify outer radius $R$ and inner radius $r$ measured from the axis of rotation, and integrate $V = \\pi \\int_a^b (R^2 - r^2)\\,dx$.',
  },
  {
    id: 'frq-7.1-liate',
    section: '7.1',
    group: 'Exam 1',
    title: 'Integration by Parts (Product / LIATE)',
    notesPages: 'pp. 1, 4–5',
    examplePrompt: 'Evaluate $\\int x e^{4x}\\,dx$ (or $\\int_0^{\\pi} 2\\pi x \\cos x\\,dx$).',
    keyPoints: [
      {
        label: 'Recognize $u$-sub fails and use Integration by Parts: $\\int u\\,dv = uv - \\int v\\,du$',
        patterns: ['by parts', 'ibp', 'u\\s*v\\s*-\\s*int', 'uv\\s*-'],
      },
      {
        label: 'Pick $u$ (LIATE / derivative gets simpler) and $dv$ (rest, including $dx$), find $du$ and $v$',
        patterns: ['liate', 'ilate', 'choose u', 'pick u', 'let u', 'u\\s*=', 'dv\\s*='],
      },
    ],
    generalApproach:
      'When $u$-substitution does not work on a product of unrelated functions, use **Integration by Parts** ($\\int u\\,dv = uv - \\int v\\,du$). Pick $u$ using **LIATE** (Inverse, Log, Algebraic, Trig, Exponential — the part that simplifies when differentiated) and $dv$ as the rest, compute $du$ and $v$, then evaluate the simpler integral.',
  },
  {
    id: 'frq-7.1-solo',
    section: '7.1',
    group: 'Exam 1',
    title: 'IBP with Solo Log / Inverse Trig ($dv = dx$)',
    notesPages: 'p. 5',
    examplePrompt: 'Evaluate $\\int \\arcsin(x)\\,dx$ (or $\\int \\ln(x)\\,dx$).',
    keyPoints: [
      {
        label: 'Use Integration by Parts with $u = \\arcsin(x)$ (or $\\ln x$) and $dv = 1\\,dx$ ($v = x$)',
        patterns: ['by parts', 'ibp', 'dv\\s*=\\s*(1\\s*)?dx', 'v\\s*=\\s*x', 'u\\s*=\\s*(arc|ln)'],
      },
      {
        label: 'Apply $uv - \\int v\\,du$ and evaluate the remaining algebraic integral (via $u$-sub)',
        patterns: ['uv', 'u-sub', 'u sub', 'substitut', '1\\s*-\\s*x\\^2', 'cancel'],
      },
    ],
    generalApproach:
      'Use **Integration by Parts** by setting $u = \\arcsin(x)$ (or $\\ln x$) and $dv = 1\\,dx$ so $v = x$. Apply $uv - \\int v\\,du$, then finish the remaining integral (e.g. $u$-substitution $w = 1 - x^2$ for $\\int \\frac{x}{\\sqrt{1-x^2}}\\,dx$, or simplifying $\\int x\\cdot\\frac{1}{x}\\,dx = \\int 1\\,dx$).',
  },
  {
    id: 'frq-7.2-sin-cos-odd',
    section: '7.2',
    group: 'Exam 1',
    title: 'Trig Integrals: $\\sin^m x \\cos^n x$ (Odd Power)',
    notesPages: 'pp. 1, 6–7',
    examplePrompt: 'Evaluate $\\int \\cos^2(x)\\sin^5(x)\\,dx$.',
    keyPoints: [
      {
        label: 'Split off one factor from the odd power (e.g. $\\sin x\\,dx$ or $\\cos x\\,dx$) for $du$',
        patterns: ['split', 'peel', 'save one', 'pull out', 'factor out', 'odd'],
      },
      {
        label: 'Convert remaining even powers using $\\sin^2 x + \\cos^2 x = 1$',
        patterns: ['sin\\^2.*cos\\^2', '1\\s*-\\s*cos\\^2', '1\\s*-\\s*sin\\^2', 'pythag', 'identity'],
      },
      {
        label: 'Substitute $u$ as the other trig function ($u = \\cos x$ or $u = \\sin x$) and integrate polynomial',
        patterns: ['u\\s*=\\s*(cos|sin)', 'u-sub', 'u sub', 'substitut'],
      },
    ],
    generalApproach:
      'When $\\sin$ or $\\cos$ has an **odd power**, split off one factor to pair with $dx$ as $du$, rewrite the remaining even power using $\\sin^2 x + \\cos^2 x = 1$, and substitute $u =$ the other function (e.g. save $\\sin x\\,dx$, convert $\\sin^4 x = (1 - \\cos^2 x)^2$, and set $u = \\cos x$).',
  },
  {
    id: 'frq-7.2-sin-cos-even',
    section: '7.2',
    group: 'Exam 1',
    title: 'Trig Integrals: $\\sin^m x \\cos^n x$ (Both Even)',
    notesPages: 'p. 6',
    examplePrompt: 'Evaluate $\\int \\sin^2(x)\\cos^2(x)\\,dx$ (or $\\int \\cos^2(x)\\,dx$).',
    keyPoints: [
      {
        label: 'Use half-angle / power-reduction identities',
        patterns: ['half.?angle', 'power.?reduc', 'double.?angle', '1\\s*-\\s*cos\\s*\\(?2x', '1\\s*\\+\\s*cos\\s*\\(?2x', 'identity', 'identities'],
      },
      {
        label: 'Expand and repeat if needed, then integrate the $\\cos(kx)$ terms',
        patterns: ['expand', 'integrate', 'cos\\s*2x', 'cos\\(2x\\)', 'sin\\(2x\\)', '4x'],
      },
    ],
    generalApproach:
      'When both powers of $\\sin x$ and $\\cos x$ are **even**, apply the half-angle identities $\\sin^2 x = \\frac{1 - \\cos(2x)}{2}$ and $\\cos^2 x = \\frac{1 + \\cos(2x)}{2}$ (re-applying if needed after expanding) and integrate.',
  },
  {
    id: 'frq-7.2-tan-sec',
    section: '7.2',
    group: 'Exam 1',
    title: 'Trig Integrals: $\\tan^m x \\sec^n x$',
    notesPages: 'pp. 1, 7',
    examplePrompt: 'Evaluate $\\int \\tan^m(x)\\sec^n(x)\\,dx$ (with $n$ even, or both $m,n$ odd).',
    keyPoints: [
      {
        label: 'If $\\sec$ power $n$ is even: save $\\sec^2 x\\,dx$, use $u = \\tan x$ and $\\sec^2 x = 1 + \\tan^2 x$',
        patterns: ['sec\\^2', 'u\\s*=\\s*tan', 'even.*tan'],
      },
      {
        label: 'If $\\tan$ & $\\sec$ are both odd: save $\\sec x\\tan x\\,dx$, use $u = \\sec x$ and $\\tan^2 x = \\sec^2 x - 1$',
        patterns: ['sec.*tan', 'u\\s*=\\s*sec', 'odd.*sec', '1\\s*\\+\\s*tan\\^2', 'sec\\^2\\s*-\\s*1'],
      },
    ],
    generalApproach:
      'Use $\\sec^2 x = 1 + \\tan^2 x$: if $\\sec$ has an **even** power, save $\\sec^2 x\\,dx$ and set $u = \\tan x$; if $\\tan$ and $\\sec$ are both **odd**, save $\\sec x\\tan x\\,dx$ and set $u = \\sec x$. (Also know $\\int \\sec x\\,dx = \\ln|\\sec x + \\tan x| + C$ and $\\int \\tan x\\,dx = \\ln|\\sec x| + C$.)',
  },
  {
    id: 'frq-7.3-sin',
    section: '7.3',
    group: 'Exam 1',
    title: 'Trig Substitution: $\\sqrt{a^2 - x^2}$',
    notesPages: 'p. 8',
    examplePrompt: 'Evaluate $\\int \\sqrt{9 - x^2}\\,dx$.',
    keyPoints: [
      {
        label: 'Substitute $x = a\\sin\\theta$ and $dx = a\\cos\\theta\\,d\\theta$',
        patterns: ['sin', 'a\\s*sin', '3\\s*sin'],
      },
      {
        label: 'Simplify $\\sqrt{a^2 - x^2} = a\\cos\\theta$ and integrate the trig expression',
        patterns: ['cos', '1\\s*-\\s*sin\\^2', 'simplify', 'integrate'],
      },
      {
        label: 'Draw/use the Pythagorean right triangle to convert $\\theta$ back to $x$',
        patterns: ['triangle', 'pythag', 'back to x', 'in terms of x', 'arcsin', 'sin\\^-1'],
      },
    ],
    generalApproach:
      'For $\\sqrt{a^2 - x^2}$, substitute $x = a\\sin\\theta$ ($dx = a\\cos\\theta\\,d\\theta$) so the radical simplifies to $a\\cos\\theta$. Integrate the resulting trig integral, then label a **Pythagorean right triangle** ($\\sin\\theta = x/a$) to rewrite everything back in terms of $x$.',
  },
  {
    id: 'frq-7.3-sec',
    section: '7.3',
    group: 'Exam 1',
    title: 'Trig Substitution: $\\sqrt{x^2 - a^2}$',
    notesPages: 'pp. 8–9',
    examplePrompt: 'Evaluate $\\int \\frac{1}{\\sqrt{x^2 - 25}}\\,dx$.',
    keyPoints: [
      {
        label: 'Substitute $x = a\\sec\\theta$ and $dx = a\\sec\\theta\\tan\\theta\\,d\\theta$',
        patterns: ['sec', 'a\\s*sec', '5\\s*sec'],
      },
      {
        label: 'Simplify $\\sqrt{x^2 - a^2} = a\\tan\\theta$ and integrate',
        patterns: ['tan', 'sec\\^2\\s*-\\s*1', 'simplify', 'integrate'],
      },
      {
        label: 'Use the Pythagorean right triangle ($\\sec\\theta = x/a$) to convert back to $x$',
        patterns: ['triangle', 'pythag', 'back to x', 'in terms of x', 'abs', 'constant'],
      },
    ],
    generalApproach:
      'For $\\sqrt{x^2 - a^2}$, substitute $x = a\\sec\\theta$ ($dx = a\\sec\\theta\\tan\\theta\\,d\\theta$) so the radical becomes $a\\tan\\theta$. Integrate in $\\theta$ (here $\\int \\sec\\theta\\,d\\theta = \\ln|\\sec\\theta + \\tan\\theta| + C$), then use a **Pythagorean triangle** ($\\sec\\theta = x/a$, $\\tan\\theta = \\frac{\\sqrt{x^2-a^2}}{a}$) to convert back to $x$.',
  },
  {
    id: 'frq-7.3-tan',
    section: '7.3',
    group: 'Exam 1',
    title: 'Trig Substitution: $\\sqrt{x^2 + a^2}$',
    notesPages: 'p. 8',
    examplePrompt: 'Evaluate $\\int \\frac{1}{x^2\\sqrt{x^2 + 4}}\\,dx$.',
    keyPoints: [
      {
        label: 'Substitute $x = a\\tan\\theta$ and $dx = a\\sec^2\\theta\\,d\\theta$',
        patterns: ['tan', 'a\\s*tan', '2\\s*tan'],
      },
      {
        label: 'Simplify $\\sqrt{x^2 + a^2} = a\\sec\\theta$ and integrate',
        patterns: ['sec', 'tan\\^2\\s*\\+\\s*1', '1\\s*\\+\\s*tan\\^2', 'integrate'],
      },
      {
        label: 'Use the Pythagorean right triangle ($\\tan\\theta = x/a$) to convert back to $x$',
        patterns: ['triangle', 'pythag', 'back to x', 'in terms of x'],
      },
    ],
    generalApproach:
      'For $\\sqrt{x^2 + a^2}$, substitute $x = a\\tan\\theta$ ($dx = a\\sec^2\\theta\\,d\\theta$) so $\\sqrt{x^2 + a^2} = a\\sec\\theta$. Simplify and integrate in $\\theta$, then use a **Pythagorean triangle** ($\\tan\\theta = x/a$) to express the antiderivative in $x$.',
  },
  {
    id: 'frq-7.4-long-div',
    section: '7.4',
    group: 'Exam 1',
    title: 'Rational Functions: Long Division First',
    notesPages: 'pp. 1, 10',
    examplePrompt: 'Evaluate $\\int \\frac{x^2 + 3}{x + 1}\\,dx$.',
    keyPoints: [
      {
        label: 'Check degree: since $\\deg(\\text{num}) \\ge \\deg(\\text{den})$, perform polynomial long division first',
        patterns: ['long div', 'divide', 'degree', 'quotient', 'remainder'],
      },
      {
        label: 'Integrate the quotient polynomial plus the proper remainder fraction',
        patterns: ['integrat', 'ln', 'log', 'partial'],
      },
    ],
    generalApproach:
      'Partial fractions requires $\\deg(\\text{numerator}) < \\deg(\\text{denominator})$. When $\\deg(\\text{num}) \\ge \\deg(\\text{den})$, do **polynomial long division** first to get $\\text{quotient} + \\frac{\\text{remainder}}{\\text{denominator}}$, then integrate.',
  },
  {
    id: 'frq-7.4-pfd',
    section: '7.4',
    group: 'Exam 1',
    title: 'Partial Fraction Decomposition',
    notesPages: 'pp. 1, 10',
    examplePrompt:
      'Evaluate $\\int \\frac{1}{(x^2 + 1)x^3}\\,dx$ (or $\\int \\frac{3x}{(x+2)(x+3)}\\,dx$).',
    keyPoints: [
      {
        label: 'Factor denominator and write the PFD template (repeating powers $1\\dots k$, $Ax+B$ over quadratics)',
        patterns: ['factor', 'ax\\s*\\+\\s*b', 'quadratic', 'repeat', 'linear', 'decompos', 'template'],
      },
      {
        label: 'Multiply by denominator and solve for constants ($A, B, \\dots$) by plugging roots or equating coefficients',
        patterns: ['multiply', 'clear denom', 'root', 'plug', 'coeff', 'solve for'],
      },
      {
        label: 'Integrate terms into $\\ln|\\dots|$ and $\\frac{1}{a}\\arctan(u/a)$',
        patterns: ['ln', 'log', 'arctan', 'tan\\^-1'],
      },
    ],
    generalApproach:
      'Ensure $\\deg(\\text{num}) < \\deg(\\text{den})$, factor the denominator into linear and irreducible quadratic factors, set up undetermined coefficients (all powers $1\\dots k$ for repeated factors; $Ax+B$ over quadratics), multiply through to solve for $A, B, \\dots$ (by plugging roots and/or matching coefficients), and integrate into $\\ln$ and $\\arctan$ terms.',
  },
  {
    id: 'frq-7.7-simpson',
    section: '7.7',
    group: 'Exam 1',
    title: "Simpson's Rule Approximation",
    notesPages: 'pp. 1, 11',
    examplePrompt:
      'Approximate $\\int_a^b g(x)\\,dx$ using $S_n$ (when no elementary antiderivative exists or only a table of data points is given).',
    keyPoints: [
      {
        label: 'Verify $n$ is even and compute $\\Delta x = \\frac{b - a}{n}$',
        patterns: ['even', 'delta\\s*x', 'b\\s*-\\s*a', '/\\s*n'],
      },
      {
        label: 'Apply Simpson weights $1, 4, 2, 4, \\dots, 4, 1$ with factor $\\frac{1}{3}\\Delta x$',
        patterns: ['1/3', '3\\)', '4.*2', '1,\\s*4,\\s*2', 'pattern', 'weight'],
      },
    ],
    generalApproach:
      'Ensure $n$ is **even** and compute $\\Delta x = \\frac{b - a}{n}$. Evaluate $S_n = \\frac{\\Delta x}{3}\\left[g(x_0) + 4g(x_1) + 2g(x_2) + 4g(x_3) + \\dots + 4g(x_{n-1}) + g(x_n)\\right]$.',
  },
  {
    id: 'frq-7.7-error',
    section: '7.7',
    group: 'Exam 1',
    title: "Simpson's Error Bound",
    notesPages: 'pp. 1, 11',
    examplePrompt:
      'Find an upper bound on $|E_S|$ (or the minimum even $n$ for a target accuracy) for $\\int_a^b g(x)\\,dx$.',
    keyPoints: [
      {
        label: 'Find $K = \\max |g^{(4)}(x)|$ (4th derivative) on $[a, b]$',
        patterns: ['4th', 'fourth', 'g\\^\\{\\(4\\)\\}', 'k\\s*=', 'max'],
      },
      {
        label: 'Use $|E_S| \\le \\frac{K(b - a)^5}{180 n^4}$',
        patterns: ['180', 'n\\^4', '\\(b\\s*-\\s*a\\)\\^5', 'error bound', 'e_s'],
      },
    ],
    generalApproach:
      'Compute the **4th derivative** $g^{(4)}(x)$ and bound $K = \\max_{x\\in[a,b]} |g^{(4)}(x)|$. Plug into $|E_S| \\le \\frac{K(b-a)^5}{180 n^4}$ (and if solving for $n$, pick the smallest **even** integer satisfying the inequality).',
  },

  // ===== EXAM 2: 6.4, 7.8, 8.1-8.3 =====
  {
    id: 'frq-8.1-arclength',
    section: '8.1',
    group: 'Exam 2',
    title: 'Arc Length of $y = f(x)$ or $x = g(y)$',
    notesPages: 'pp. 12, 14',
    examplePrompt: 'Find the exact arc length of $y = f(x)$ on $[a, b]$.',
    keyPoints: [
      {
        label: 'Compute derivative $f\'(x)$ (or $g\'(y)$) and set up $ds = \\sqrt{1 + (f\'(x))^2}\\,dx$',
        patterns: ['1\\s*\\+\\s*.*\\^2', 'sqrt', 'ds', 'derivative', 'f\\s*\''],
      },
      {
        label: 'Simplify inside the square root (often factoring a perfect square $(a \\pm b)^2$) and integrate on $[a, b]$',
        patterns: ['square', 'binomial', 'simplify', 'cancel', 'integrat'],
      },
    ],
    generalApproach:
      'Compute $y\'$ (or $x\'$) and set up $S = \\int_a^b \\sqrt{1 + (dy/dx)^2}\\,dx$ (or in $y$). Expand and simplify $1 + (y\')^2$ — usually it factors into a **perfect square** $(a + b)^2$ so the square root cancels — then integrate over $[a, b]$.',
  },
  {
    id: 'frq-8.2-surface-area',
    section: '8.2',
    group: 'Exam 2',
    title: 'Surface Area of Revolution',
    notesPages: 'pp. 12, 15',
    examplePrompt: 'Find the surface area obtained by rotating $y = (x - 5)^2$ on $[4, 6]$ about the $x$-axis.',
    keyPoints: [
      {
        label: 'Use $SA = \\int 2\\pi r\\,ds$ where $r$ is the distance to the axis of rotation ($y$ for $x$-axis, $x$ for $y$-axis)',
        patterns: ['2\\s*pi', '2π', 'radius', 'r\\s*=\\s*[xy]', 'f\\(x\\)', 'circumference'],
      },
      {
        label: 'Multiply by $ds = \\sqrt{1 + (y\')^2}\\,dx$ (or $dy$) and integrate over bounds',
        patterns: ['ds', 'sqrt', '1\\s*\\+\\s*.*\\^2', 'arc length', 'integrat'],
      },
    ],
    generalApproach:
      'Set up $SA = \\int 2\\pi r\\,ds$, where the radius $r$ is the distance from the curve to the rotation axis ($r = y = f(x)$ about the $x$-axis, or $r = x$ about the $y$-axis), and $ds = \\sqrt{1 + (f\'(x))^2}\\,dx$ (or $\\sqrt{1 + (g\'(y))^2}\\,dy$).',
  },
  {
    id: 'frq-8.3a-linear',
    section: '8.3a',
    group: 'Exam 2',
    title: 'Hydrostatic Force on Vertical Plate (Constant / Linear Width)',
    notesPages: 'pp. 13, 16',
    examplePrompt: 'Set up the integral for the hydrostatic force on a vertical triangular or trapezoidal plate submerged in water.',
    keyPoints: [
      {
        label: 'Choose a coordinate axis ($x=0$ at top/surface) and write slice depth $d(x)$',
        patterns: ['x\\s*=\\s*0', 'y\\s*=\\s*0', 'coord', 'depth', 'd\\('],
      },
      {
        label: 'Express slice width $w(x)$ linearly using point-slope / similar triangles',
        patterns: ['width', 'w\\(', 'linear', 'slope', 'similar', 'two.?point', '2.?point'],
      },
      {
        label: 'Integrate $F = \\rho g \\int (\\text{depth})(\\text{width})\\,dx$',
        patterns: ['rho\\s*g', 'ρg', 'density', '9\\.8', '62\\.5', '9800', 'integrat'],
      },
    ],
    generalApproach:
      'Set $x = 0$ (e.g. at the water surface or top of plate). Find each horizontal slice\'s **depth** $d(x)$ and **width** $w(x)$ (using point-slope $w - w_1 = m(x - x_1)$ or similar triangles when sides slope), then integrate $F = \\rho g \\int_a^b d(x) w(x)\\,dx$.',
  },
  {
    id: 'frq-8.3a-inclined',
    section: '8.3a',
    group: 'Exam 2',
    title: 'Hydrostatic Force on an Inclined Dam / Plate',
    notesPages: 'pp. 16–17',
    examplePrompt: 'Set up the hydrostatic force on a trapezoidal dam inclined at an angle $\\theta$ to the horizontal.',
    keyPoints: [
      {
        label: 'Draw a horizontal slice along the sloped face and express depth and width',
        patterns: ['slice', 'depth', 'width'],
      },
      {
        label: 'Account for the incline by multiplying by $\\frac{1}{\\sin\\theta}$ ($ds = \\frac{dx}{\\sin\\theta}$)',
        patterns: ['sin', 'incline', 'angle', 'theta', 'θ', 'slant'],
      },
    ],
    generalApproach:
      'Set up depth $d(x)$ and width $w(x)$ just as for a vertical plate, but because the plate slopes at angle $\\theta$, slice height along the face is $\\frac{dx}{\\sin\\theta}$, giving $F = \\frac{\\rho g}{\\sin\\theta}\\int d(x) w(x)\\,dx$.',
  },
  {
    id: 'frq-8.3a-circle',
    section: '8.3a',
    group: 'Exam 2',
    title: 'Hydrostatic Force on a Circular Plate',
    notesPages: 'p. 17',
    examplePrompt: 'Set up the hydrostatic force on a vertical circular (or semicircular) plate of radius $R$ submerged in water.',
    keyPoints: [
      {
        label: 'Place $x = 0$ at the circle center and use $x^2 + (w/2)^2 = R^2$ so width $w = 2\\sqrt{R^2 - x^2}$',
        patterns: ['circle', 'x\\^2.*r\\^2', '2\\s*sqrt', 'sqrt.*r\\^2\\s*-\\s*x\\^2', 'width'],
      },
      {
        label: 'Multiply by depth $d(x)$ and $\\rho g$, then integrate over the submerged $x$-interval',
        patterns: ['depth', 'rho', 'ρ', '9800', '62\\.5', 'integrat'],
      },
    ],
    generalApproach:
      'Place the origin at the center of the circle so $x^2 + (w/2)^2 = R^2$, giving slice width $w(x) = 2\\sqrt{R^2 - x^2}$. Multiply by slice depth $d(x)$ and $\\rho g$, and integrate over the submerged vertical span.',
  },
  {
    id: 'frq-6.4-tank',
    section: '6.4',
    group: 'Exam 2',
    title: 'Work: Pumping Water Out of a Tank',
    notesPages: 'pp. 12, 18–19',
    examplePrompt: 'Find the work required to pump water out of a trapezoidal trough or spherical tank through a spout.',
    keyPoints: [
      {
        label: 'Find slice area $A(x)$ (width$\\times$length for trough, $\\pi(R^2-x^2)$ for sphere) and force $F_i = \\rho g A(x)\\Delta x$',
        patterns: ['slice', 'area', 'volume', 'a\\(', 'rho\\s*g', 'ρg', 'force'],
      },
      {
        label: 'Find lift distance $d_i$ from the slice to the spout/outlet (including spout height)',
        patterns: ['distance', 'lift', 'spout', 'outlet', 'd_i', 'd\\('],
      },
      {
        label: 'Integrate $W = \\int F(x) d(x)\\,dx$ over the water depth bounds',
        patterns: ['integrat', 'bound', 'limit', 'work'],
      },
    ],
    generalApproach:
      'Take a horizontal slice of thickness $\\Delta x$: find its **force** $F_i = \\rho g A(x)\\Delta x$ (using linear width for troughs or $\\pi(R^2-x^2)$ for spheres) and its **lift distance** $d_i$ to the top of the spout, then integrate $W = \\int_a^b \\rho g A(x) d(x)\\,dx$ over the water-filled region.',
  },
  {
    id: 'frq-6.4-build',
    section: '6.4',
    group: 'Exam 2',
    title: 'Work: Building a Structure',
    notesPages: 'p. 19',
    examplePrompt: 'Find the work to build a solid structure (e.g., cross-section bounded by $y = x^2$ up to height $4\\text{ m}$) from density $\\rho$.',
    keyPoints: [
      {
        label: 'Slice horizontally at height $y$ ($dy$) and express cross-sectional area $A(y)$ in terms of $y$',
        patterns: ['dy', 'height y', 'horizontal', 'slice', 'area', 'in terms of y'],
      },
      {
        label: 'Multiply slice weight $\\rho g A(y)\\,dy$ by lift distance $y$ from ground and integrate',
        patterns: ['lift.*y', 'distance.*y', 'y\\s*a\\(y\\)', 'rho', 'integrat'],
      },
    ],
    generalApproach:
      'Since layers are lifted to height $y$, integrate with respect to $y$: express horizontal cross-sectional area $A(y)$ in terms of $y$, multiply weight $\\rho g A(y)\\,dy$ by lift distance $y$, and integrate $W = \\rho g \\int_0^H y A(y)\\,dy$.',
  },
  {
    id: 'frq-6.4-leaking',
    section: '6.4',
    group: 'Exam 2',
    title: 'Work: Leaking Bucket / Changing Weight',
    notesPages: 'pp. 12, 19–20',
    examplePrompt:
      'Lift a $4\\text{ lb}$ bucket holding $50\\text{ lb}$ of water up an $80\\text{ ft}$ building at $2\\text{ ft/s}$ while leaking at $0.2\\text{ lb/s}$.',
    keyPoints: [
      {
        label: 'Convert time-rate leak into loss per foot: $(\\text{leak rate}) / (\\text{lift speed})$',
        patterns: ['rate', 'lb/ft', 'per ft', 'per foot', 'speed', 'divide', '0\\.2\\s*/\\s*2'],
      },
      {
        label: 'Write weight $m(x) = m_0 - (\\text{loss/ft})x$ and integrate $\\int_0^H m(x)\\,dx$ (plus bucket weight $\\times H$)',
        patterns: ['m\\s*=|initial.*-', '50\\s*-', 'bucket', 'integrat'],
      },
    ],
    generalApproach:
      'Find the water weight as a function of height $x$: $m(x) = m_0 - \\left(\\frac{\\text{leak rate}}{\\text{lift speed}}\\right)x$. Integrate $\\int_0^H m(x)\\,dx$ for the water, and add $(\\text{bucket weight}) \\times H$.',
  },
  {
    id: 'frq-8.3b-composite',
    section: '8.3b',
    group: 'Exam 2',
    title: 'Center of Mass: Combined Regular Shapes',
    notesPages: 'pp. 13, 21',
    examplePrompt: 'Find the centroid $(\\bar{x}, \\bar{y})$ of a lamina made of a rectangle and circle (or triangle) with constant density $\\rho$.',
    keyPoints: [
      {
        label: 'Find the area/mass and individual centroid $(\\bar{x}_i, \\bar{y}_i)$ of each regular shape (triangle: $\\frac{1}{3}$ height)',
        patterns: ['each shape', 'individual', 'area', '1/3', 'centroid', 'center'],
      },
      {
        label: 'Compute $\\bar{x} = \\frac{\\sum M_y}{\\sum m} = \\frac{\\sum \\bar{x}_i A_i}{\\sum A_i}$ and $\\bar{y} = \\frac{\\sum M_x}{\\sum m}$ ($\\rho$ cancels)',
        patterns: ['sum', 'add', 'm_y', 'm_x', 'cancel', 'divide by.*(mass|area)'],
      },
    ],
    generalApproach:
      'Find each piece\'s area $A_i$ and individual centroid $(\\bar{x}_i, \\bar{y}_i)$ (for triangles, $\\frac{1}{3}$ height from the base). Compute moments $M_y = \\sum \\bar{x}_i m_i$ and $M_x = \\sum \\bar{y}_i m_i$, and divide by total mass $\\sum m_i$ ($\\rho$ cancels out).',
  },
  {
    id: 'frq-8.3b-curves',
    section: '8.3b',
    group: 'Exam 2',
    title: 'Center of Mass: Region Between Two Curves',
    notesPages: 'pp. 13, 22',
    examplePrompt: 'Find the centroid $(\\bar{x}, \\bar{y})$ of the region between $y = f(x)$ and $y = g(x)$ on $[a, b]$.',
    keyPoints: [
      {
        label: 'Compute total area $A = \\int_a^b (f(x) - g(x))\\,dx$',
        patterns: ['area', 'int.*f.*-.*g'],
      },
      {
        label: 'Compute $M_y = \\int_a^b x(f(x) - g(x))\\,dx$ and $M_x = \\frac{1}{2}\\int_a^b (f(x)^2 - g(x)^2)\\,dx$, then divide by $A$',
        patterns: ['1/2', 'f\\(x\\)\\^2', 'f\\^2\\s*-\\s*g\\^2', 'm_x', 'm_y', 'divide'],
      },
    ],
    generalApproach:
      'Compute area $A = \\int_a^b (f(x)-g(x))\\,dx$, then moments $M_y = \\int_a^b x(f(x)-g(x))\\,dx$ and $M_x = \\frac{1}{2}\\int_a^b (f(x)^2 - g(x)^2)\\,dx$. Finally, $(\\bar{x}, \\bar{y}) = \\left(\\frac{M_y}{A}, \\frac{M_x}{A}\\right)$.',
  },
  {
    id: 'frq-7.8-limit',
    section: '7.8',
    group: 'Exam 2',
    title: 'Improper Integrals: Limit & $p$-Test',
    notesPages: 'pp. 12, 23',
    examplePrompt: 'Determine whether $\\int_1^{\\infty} \\frac{1}{x^2}\\,dx$ or $\\int_0^2 \\frac{1}{x}\\,dx$ converges or diverges.',
    keyPoints: [
      {
        label: 'First rewrite the improper bound (or discontinuity) as a limit ($\\lim_{R\\to\\infty}$ or one-sided)',
        patterns: ['lim', 'rewrite', 'replace.*infty', 'split', 'asymptote', 'discont'],
      },
      {
        label: 'Find the antiderivative, evaluate at bounds, then take the limit (or apply $p$-test: $p>1$ at $\\infty$, $p<1$ at $0$)',
        patterns: ['antideriv', 'integrat', 'evaluate.*lim', 'p\\s*>\\s*1', 'p\\s*<\\s*1'],
      },
    ],
    generalApproach:
      'First **rewrite as a limit** (e.g. $\\lim_{R\\to\\infty}\\int_1^R$ or $\\lim_{R\\to 0^+}\\int_R^2$, splitting if a discontinuity is interior). Then compute the antiderivative and evaluate the limit. Shortcut: $\\int_1^\\infty x^{-p}\\,dx$ converges iff $p > 1$; $\\int_0^a x^{-p}\\,dx$ converges iff $p < 1$.',
  },
  {
    id: 'frq-7.8-comparison',
    section: '7.8',
    group: 'Exam 2',
    title: 'Improper Integrals: Comparison Test',
    notesPages: 'pp. 12, 23–24',
    examplePrompt: 'Determine whether $\\int_1^{\\infty} \\frac{1}{x^2 + x + 1}\\,dx$ converges or diverges without integrating directly.',
    keyPoints: [
      {
        label: 'Confirm integrands are non-negative and bound $0 \\le g(x) \\le f(x)$ against a known benchmark ($1/x^p$)',
        patterns: ['compar', 'bound', '0\\s*<=', 'non.?neg', 'pos', '1/x', 'greater', 'less', 'smaller', 'larger'],
      },
      {
        label: 'If the larger integral converges, the smaller converges (if smaller diverges, larger diverges)',
        patterns: ['larger.*converg', 'smaller.*diverg', 'converg', 'p\\s*>\\s*1', 'p\\s*=\\s*2'],
      },
    ],
    generalApproach:
      'Verify $f(x) \\ge g(x) \\ge 0$ and compare with a known benchmark like $\\frac{1}{x^p}$: here $\\frac{1}{x^2+x+1} \\le \\frac{1}{x^2}$, and since $\\int_1^\\infty \\frac{1}{x^2}\\,dx$ converges ($p=2>1$), the smaller integral also **converges**.',
  },

  // ===== EXAM 3: 11.1 - 11.10 =====
  {
    id: 'frq-11.1-lhopital',
    section: '11.1',
    group: 'Exam 3',
    title: 'Sequences: L’Hôpital’s Rule & Trig Traps',
    notesPages: 'p. 26',
    examplePrompt: 'Determine whether $a_n = \\frac{\\ln n}{n}$ or $b_n = \\sin(2\\pi n)$ converges or diverges.',
    keyPoints: [
      {
        label: 'Convert $n$ to continuous $x$ to take $\\lim_{x\\to\\infty}$ via L’Hôpital’s Rule',
        patterns: ['hopital', 'lhospital', 'continuous', 'f\\(x\\)', 'change.*to x', 'replace n'],
      },
      {
        label: 'Watch for integer-only patterns like $\\sin(2\\pi n) = 0$ (converges even if $\\sin(2\\pi x)$ DNE)',
        patterns: ['integer', 'sin\\(2', 'oscillat', 'discrete', 'dne', '0'],
      },
    ],
    generalApproach:
      'Take $\\lim_{n\\to\\infty} a_n$: replace $n$ with continuous $x$ to apply **L’Hôpital’s Rule** on $\\infty/\\infty$ or $0/0$ forms. Note: if $f(x)$ oscillates (e.g. $\\sin(2\\pi x)$ DNE), check whether integer values $n$ still simplify to a constant (e.g. $\\sin(2\\pi n) = 0$).',
  },
  {
    id: 'frq-11.1-seq-types',
    section: '11.1',
    group: 'Exam 3',
    title: 'Sequences: $c r^n$, $(1/n)^p$, Absolute Value & Squeeze Theorem',
    notesPages: 'pp. 26–27',
    examplePrompt: 'Find $\\lim_{n\\to\\infty} (-1)^n \\frac{1}{n}$ or $\\lim_{n\\to\\infty} \\frac{2^{n+1}}{(-5)^n}$ or $\\lim_{n\\to\\infty} \\frac{\\cos n}{n}$.',
    keyPoints: [
      {
        label: 'Use Absolute Value Theorem ($\lim |a_n| = 0 \\implies \\lim a_n = 0$) or Squeeze Theorem ($a_n \\le b_n \\le c_n$)',
        patterns: ['abs', 'squeeze', 'sandwich', 'bound', '0'],
      },
      {
        label: 'Rewrite exponentials into $c r^n$ ($|r| < 1 \\to 0$, $r=1 \\to c$) and $p$-sequences $(1/n)^p$ ($p > 0 \\to 0$)',
        patterns: ['r\\^n', '\\|r\\|\\s*<\\s*1', 'ratio', 'p\\s*>\\s*0', 'geometric'],
      },
    ],
    generalApproach:
      'For alternating terms, check $\\lim |a_n| = 0$ (Absolute Value Theorem) or bound with the **Squeeze Theorem**. For exponentials, rewrite as $c r^n$ (converges to $0$ if $|r|<1$, $c$ if $r=1$, else diverges). For $(1/n)^p$, converges to $0$ iff $p > 0$.',
  },
  {
    id: 'frq-11.2-tfd-geom',
    section: '11.2',
    group: 'Exam 3',
    title: 'Series: Test for Divergence & Geometric Series',
    notesPages: 'p. 28',
    examplePrompt: 'Determine whether $\\sum_{n=0}^{\\infty} c r^n$ converges or diverges, and find its sum if convergent.',
    keyPoints: [
      {
        label: 'Test for Divergence first: if $\\lim_{n\\to\\infty} a_n \\ne 0$, it diverges (if $= 0$, inconclusive)',
        patterns: ['divergence test', 'test for divergence', 'tfd', 'lim.*\\!=\\s*0', 'not 0', 'inconclusive'],
      },
      {
        label: 'For geometric series $\\sum c r^n$: converges iff $|r| < 1$ to $\\frac{\\text{first term}}{1 - r}$',
        patterns: ['geometric', '\\|r\\|\\s*<\\s*1', '1\\s*-\\s*r', 'first term'],
      },
    ],
    generalApproach:
      'Always check the **Test for Divergence** first: if $\\lim_{n\\to\\infty} a_n \\ne 0$, the series diverges (note: $\\lim a_n = 0$ proves nothing). For a **geometric series**, check $|r| < 1$; if true, it converges to $\\frac{\\text{first term}}{1 - r}$, otherwise it diverges.',
  },
  {
    id: 'frq-11.3-integral-p',
    section: '11.3',
    group: 'Exam 3',
    title: 'Series: Integral Test & $p$-Series Test',
    notesPages: 'p. 28',
    examplePrompt: 'Test $\\sum_{n=1}^{\\infty} n e^{-n^2}$ or $\\sum_{n=1}^{\\infty} \\frac{1}{n^p}$ for convergence.',
    keyPoints: [
      {
        label: 'Integral Test: verify $f(x)$ is positive, continuous, and decreasing, then test $\\int_1^{\\infty} f(x)\\,dx$',
        patterns: ['pos', 'cont', 'decreas', 'improper', 'int'],
      },
      {
        label: 'Both the series and integral converge/diverge together ($p$-series $\\sum 1/n^p$ converges iff $p > 1$)',
        patterns: ['together', 'same', 'p.?series', 'p\\s*>\\s*1'],
      },
    ],
    generalApproach:
      'For the **Integral Test**, first check that $f(x)$ is **positive, continuous, and decreasing** on $[1, \\infty)$; then $\\sum a_n$ and $\\int_1^{\\infty} f(x)\\,dx$ both converge or both diverge. Shortcut for **$p$-series** $\\sum \\frac{1}{n^p}$: converges if $p > 1$, diverges if $p \\le 1$.',
  },
  {
    id: 'frq-11.4-comparison',
    section: '11.4',
    group: 'Exam 3',
    title: 'Series: Direct & Limit Comparison Tests',
    notesPages: 'pp. 28–29',
    examplePrompt: 'Determine whether $\\sum_{n=2}^{\\infty} \\frac{n^2}{n^4 - 1}$ converges or diverges.',
    keyPoints: [
      {
        label: 'Confirm positive terms and pick a simpler benchmark $b_n$ (leading powers, e.g. $1/n^p$)',
        patterns: ['pos', 'b_n', 'leading', 'benchmark', 'p.?series', '1/n'],
      },
      {
        label: 'DCT ($0 \\le a_n \\le b_n$) or LCT ($\\lim \\frac{a_n}{b_n} = L$ finite and $> 0 \\implies$ same behavior)',
        patterns: ['dct', 'lct', 'limit comp', 'direct comp', 'a_n\\s*/\\s*b_n', 'finite', '0\\s*<\\s*l'],
      },
    ],
    generalApproach:
      'Verify terms are **positive** and choose a benchmark $b_n$ from dominant terms (e.g. $\\frac{n^2}{n^4} = \\frac{1}{n^2}$). Either bound $0 \\le a_n \\le b_n$ (**Direct Comparison**) or compute $L = \\lim_{n\\to\\infty} \\frac{a_n}{b_n}$ (**Limit Comparison**): if $0 < L < \\infty$, both series converge or both diverge.',
  },
  {
    id: 'frq-11.5-ast-ac-cc',
    section: '11.5',
    group: 'Exam 3',
    title: 'Alternating Series Test, AC vs CC & Error Bound',
    notesPages: 'pp. 29–30',
    examplePrompt:
      'Classify $\\sum_{n=1}^{\\infty} \\frac{(-1)^n n}{n^2 + 1}$ as AC, CC, or D, and state how to bound $|S - s_N|$.',
    keyPoints: [
      {
        label: 'AST: check $b_n = |a_n|$ is decreasing and $\\lim_{n\\to\\infty} b_n = 0$ (gives convergence)',
        patterns: ['ast', 'alternating', 'decreas', 'lim.*0', 'b_n'],
      },
      {
        label: 'Test $\\sum |a_n|$ separately: if $\\sum |a_n|$ converges $\\implies$ AC; if it diverges while $\\sum a_n$ converges $\\implies$ CC',
        patterns: ['abs', '\\|a_n\\|', 'conditional', 'cc', 'ac'],
      },
      {
        label: 'AST Error Bound: $|E_N| = |S - s_N| \\le b_{N+1}$ (first neglected term)',
        patterns: ['b_\\{?n\\s*\\+\\s*1', 'next term', 'error', 'first.*omitted', 'first.*neglected'],
      },
    ],
    generalApproach:
      'First check $\\sum |a_n|$: if it converges, the series is **AC**. Otherwise, apply **AST** to $\\sum (-1)^n b_n$: if $b_n$ is **decreasing** and $\\lim b_n = 0$, it converges (**CC**); if $\\lim a_n \\ne 0$, it diverges (**D**). The partial-sum error satisfies $|S - s_N| \\le b_{N+1}$.',
  },
  {
    id: 'frq-11.6-ratio-root',
    section: '11.6',
    group: 'Exam 3',
    title: 'Ratio Test & Root Test',
    notesPages: 'p. 30',
    examplePrompt: 'Test $\\sum_{n=1}^{\\infty} \\frac{(-2)^n}{n!}$ or $\\sum_{n=1}^{\\infty} \\left(\\frac{n^2+1}{3n^2+2}\\right)^n$.',
    keyPoints: [
      {
        label: 'Use Ratio Test ($L = \\lim |\\frac{a_{n+1}}{a_n}|$) for factorials/powers, or Root Test ($L = \\lim |a_n|^{1/n}$) for $(\\dots)^n$',
        patterns: ['ratio', 'root', 'a_\\{?n\\+1\\}?\\s*/\\s*a_n', '1/n', 'nth root'],
      },
      {
        label: '$L < 1 \\implies$ AC, $L > 1 \\implies$ D, $L = 1$ is inconclusive (e.g. $p$-series)',
        patterns: ['l\\s*<\\s*1', '<\\s*1', '>\\s*1', '=\\s*1.*inconclusive', 'inconclusive'],
      },
    ],
    generalApproach:
      'Use **Ratio Test** ($L = \\lim_{n\\to\\infty} \\left|\\frac{a_{n+1}}{a_n}\\right|$) when terms have $n!$ or exponentials, and **Root Test** ($L = \\lim_{n\\to\\infty} |a_n|^{1/n}$) when $|a_n| = (f(n))^n$. If $L < 1 \\implies$ AC; $L > 1 \\implies$ D; if $L = 1$, inconclusive (do not use on $p$-series).',
  },
  {
    id: 'frq-11.8-power-series',
    section: '11.8',
    group: 'Exam 3',
    title: 'Power Series: Radius & Interval of Convergence',
    notesPages: 'pp. 31–32',
    examplePrompt: 'Find the ROC and IOC of $\\sum_{n=0}^{\\infty} \\frac{3(x - 2)^n}{n + 1}$.',
    keyPoints: [
      {
        label: 'Apply Ratio (or Root) Test and set $L < 1$ to solve $|x - c| < R$ (finding ROC $R$)',
        patterns: ['ratio', 'root', 'l\\s*<\\s*1', '<\\s*1', 'radius', 'roc'],
      },
      {
        label: 'Plug BOTH endpoints $x = c - R$ and $x = c + R$ back into the series and test each individually',
        patterns: ['endpoint', 'plug', 'check.*end', 'interval', 'ioc', 'boundary'],
      },
    ],
    generalApproach:
      'Run the **Ratio (or Root) Test** on $|a_n|$ and set the limit $< 1$ to get $|x - c| < R$ (gives **ROC** $R$; note $L=0 \\implies R=\\infty$, $L=\\infty \\implies R=0$). Then **plug in both endpoints** $x = c \\pm R$ individually and apply series tests (e.g. AST, $p$-series) to determine brackets for the **IOC**.',
  },
  {
    id: 'frq-11.9-func-series',
    section: '11.9',
    group: 'Exam 3',
    title: 'Functions as Power Series & Term-by-Term Integration',
    notesPages: 'p. 33',
    examplePrompt: 'Express $f(x) = \\frac{x^2}{3 + x^3}$ as a power series, or approximate $\\int_0^{0.3} e^{-x^2}\\,dx$ within $0.0001$.',
    keyPoints: [
      {
        label: 'Rewrite into geometric form $\\frac{a}{1 - r} = \\sum_{n=0}^{\\infty} a r^n$ (or substitute into a known series like $e^u$)',
        patterns: ['geom', '1\\s*-\\s*r', 'factor', 'substitut', 'e\\^'],
      },
      {
        label: 'Integrate/differentiate term-by-term (and use AST error $\\le b_{N+1}$ when approximating)',
        patterns: ['term', 'integrat', 'differentiat', 'ast', 'error', 'b_\\{?n'],
      },
    ],
    generalApproach:
      'Rewrite rational functions into $\\frac{a}{1 - r} = \\sum a r^n$ (valid for $|r| < 1$), or substitute into a known series (like $e^{-x^2}$). Differentiate or integrate **term-by-term**, and for alternating series approximations stop when the first omitted term is smaller than the error bound.',
  },
  {
    id: 'frq-11.10-taylor',
    section: '11.10',
    group: 'Exam 3',
    title: 'Taylor / Maclaurin Series & $n^{\\text{th}}$ Derivative',
    notesPages: 'pp. 34–35',
    examplePrompt:
      'Find the Maclaurin series for $f(x) = x\\cos(2x)$, or find $f^{(12)}(0)$ given $f(x) = \\sum_{n=0}^{\\infty} c_n x^{2n}$.',
    keyPoints: [
      {
        label: 'Use $f(x) = \\sum \\frac{f^{(n)}(a)}{n!}(x - a)^n$ or substitute into memorized Maclaurin series ($e^x, \\sin x, \\cos x, \\arctan x, \\frac{1}{1-x}, \\ln(1-x)$)',
        patterns: ['memoriz', 'known', 'substitut', 'taylor', 'maclaurin', 'f\\^\\{\\(n\\)\\}'],
      },
      {
        label: 'Match the desired power $x^k$ and relate coefficient $c_k = \\frac{f^{(k)}(0)}{k!} \\implies f^{(k)}(0) = k!\\,c_k$',
        patterns: ['c_n', 'c_k', 'coeff', 'n!', 'k!', 'match', '12!'],
      },
    ],
    generalApproach:
      'Either compute derivatives via $f(x) = \\sum \\frac{f^{(n)}(a)}{n!}(x-a)^n$ or substitute into the 6 memorized Maclaurin series ($\\frac{1}{1-x}, \\ln(1-x), e^x, \\sin x, \\cos x, \\arctan x$). To find $f^{(k)}(0)$, read off the coefficient $c_k$ of $x^k$ and solve $f^{(k)}(0) = k!\\,c_k$.',
  },

  // ===== UNIT 10: 10.1 - 10.4 =====
  {
    id: 'frq-10.1-elim-param',
    section: '10.1',
    group: 'Unit 10',
    title: 'Parametric Curves: Eliminate Parameter, Direction & Parametrization',
    notesPages: 'pp. 36–37',
    examplePrompt:
      'Eliminate the parameter for $x = t^2 - 4, y = \\frac{t}{2}$ (or parametrize the ellipse $\\frac{x^2}{25} + \\frac{y^2}{9} = 1$).',
    keyPoints: [
      {
        label: 'Solve one equation for $t$ and substitute into the other (or use $\\cos^2 t + \\sin^2 t = 1$ for ellipses)',
        patterns: ['solve for t', 'substitut', 'pythag', 'cos\\^2.*sin\\^2', 'x\\s*=\\s*a\\s*cos', 'x\\s*=\\s*t'],
      },
      {
        label: 'Plug in two increasing $t$-values to determine direction along the curve',
        patterns: ['plug', '2 t', 'two t', 'increas', 'direction', 'orient', 'cycloid'],
      },
    ],
    generalApproach:
      'To convert to Cartesian, solve one equation for $t$ and substitute into the other (or set $x = a\\cos t, y = b\\sin t$ for ellipses, and recall the cycloid $x=r(\\theta-\\sin\\theta), y=r(1-\\cos\\theta)$). Plug in two increasing $t$-values to determine direction (Cartesian form loses position/direction/speed).',
  },
  {
    id: 'frq-10.2-tangents',
    section: '10.2',
    group: 'Unit 10',
    title: 'Parametric Calculus: $dy/dx$, $d^2y/dx^2$ & Tangents',
    notesPages: 'p. 38',
    examplePrompt: 'Find $\\frac{dy}{dx}$, $\\frac{d^2y}{dx^2}$, and horizontal/vertical tangents for $(x(t), y(t))$.',
    keyPoints: [
      {
        label: 'First derivative: $\\frac{dy}{dx} = \\frac{dy/dt}{dx/dt}$ (horizontal when $y\'(t)=0$; vertical when $x\'(t)=0$)',
        patterns: ['dy/dt.*dx/dt', 'y\'/x\'', 'horizontal', 'vertical', 'undefined'],
      },
      {
        label: 'Second derivative: $\\frac{d^2y}{dx^2} = \\frac{d(dy/dx)/dt}{dx/dt}$ (divide by $dx/dt$ again!)',
        patterns: ['d\\(dy/dx\\)/dt', 'divide by dx/dt', 'dx/dt.*again', 'second deriv', 'd\\^2y/dx\\^2'],
      },
    ],
    generalApproach:
      'Compute $\\frac{dy}{dx} = \\frac{dy/dt}{dx/dt}$: horizontal tangents occur where $\\frac{dy}{dt}=0$ (and $\\frac{dx}{dt}\\ne 0$), vertical where $\\frac{dx}{dt}=0$ (and $\\frac{dy}{dt}\\ne 0$). For concavity, $\\frac{d^2y}{dx^2} = \\frac{\\frac{d}{dt}(dy/dx)}{dx/dt}$.',
  },
  {
    id: 'frq-10.2-arc-sa',
    section: '10.2',
    group: 'Unit 10',
    title: 'Parametric Speed, Arc Length, Area & Surface Area',
    notesPages: 'pp. 38–39',
    examplePrompt: 'Find speed, arc length, area under a curve, or surface area of $(x(t), y(t))$ for $\\alpha \\le t \\le \\beta$.',
    keyPoints: [
      {
        label: 'Use $ds = \\sqrt{(dx/dt)^2 + (dy/dt)^2}\\,dt$ (and $\\text{speed} = \\frac{ds}{dt}$)',
        patterns: ['dx/dt.*\\^2', 'dy/dt.*\\^2', 'sqrt', 'ds', 'speed'],
      },
      {
        label: 'Area $= \\int y(t) x\'(t)\\,dt$ (or $\\int x y\'\\,dt$); Surface Area $= \\int 2\\pi r(t)\\,ds$',
        patterns: ['2\\s*pi', '2π', 'radius', 'surface', 'y.*dx/dt', 'area'],
      },
    ],
    generalApproach:
      'Compute $ds = \\sqrt{(dx/dt)^2 + (dy/dt)^2}\\,dt$ (where $\\text{speed} = \\frac{ds}{dt}$). Arc length is $\\int ds$, regular area is $\\int y\\frac{dx}{dt}\\,dt$, and surface area of revolution is $\\int 2\\pi r(t)\\,ds$ with $r(t)$ as distance to the axis.',
  },
  {
    id: 'frq-10.3-polar',
    section: '10.3',
    group: 'Unit 10',
    title: 'Polar Coordinates: Conversions & Sketching',
    notesPages: 'p. 40',
    examplePrompt: 'Convert between $(r, \\theta)$ and $(x, y)$, or sketch $r = 2\\sin\\theta$ (don’t lift pencil).',
    keyPoints: [
      {
        label: 'Use $x = r\\cos\\theta$, $y = r\\sin\\theta$, $r = \\sqrt{x^2+y^2}$, $\\theta = \\arctan(y/x)$ (adjust quadrant)',
        patterns: ['r\\s*cos', 'r\\s*sin', 'x\\^2\\s*\\+\\s*y\\^2', 'arctan', 'tan\\^-1', 'quadrant'],
      },
      {
        label: 'To sketch: graph $r$ vs $\\theta$ in Cartesian plane by quadrants I–IV, then plot $(r,\\theta)$ radially (negative $r$ flips opposite)',
        patterns: ['cartesian', 'quadrant', 'sketch', 'plot', 'negative r', 'reflect', 'opposite'],
      },
    ],
    generalApproach:
      'Convert with $x = r\\cos\\theta, y = r\\sin\\theta, r^2 = x^2 + y^2, \\tan\\theta = y/x$ (checking the quadrant). To sketch $r = f(\\theta)$, first sketch $r$ vs $\\theta$ on a Cartesian grid across quadrants I–IV, then trace $(r, \\theta)$ continuously on the polar plane (flipping through the origin whenever $r < 0$).',
  },
  {
    id: 'frq-10.4-polar-calc',
    section: '10.4',
    group: 'Unit 10',
    title: 'Polar Area & Arc Length',
    notesPages: 'p. 41',
    examplePrompt: 'Find the area enclosed by (or between) polar curves, or the arc length of $r(\\theta)$ on $[\\alpha, \\beta]$.',
    keyPoints: [
      {
        label: 'Polar area: $A = \\frac{1}{2}\\int_{\\alpha}^{\\beta} r^2\\,d\\theta$ (or $\\frac{1}{2}\\int (r_{\\text{outer}}^2 - r_{\\text{inner}}^2)\\,d\\theta$)',
        patterns: ['1/2', 'r\\^2', 'outer\\^2\\s*-\\s*inner\\^2', 'intersect', 'area'],
      },
      {
        label: 'Polar arc length: $L = \\int_{\\alpha}^{\\beta} \\sqrt{r^2 + (dr/d\\theta)^2}\\,d\\theta$',
        patterns: ['sqrt', 'r\\^2\\s*\\+\\s*.*\\^2', 'dr/d', 'r\'', 'arc length'],
      },
    ],
    generalApproach:
      'For **polar area**, find intersection/loop bounds $[\\alpha, \\beta]$ (watch for the pole $r=0$) and integrate $A = \\frac{1}{2}\\int_\\alpha^\\beta r^2\\,d\\theta$ or $\\frac{1}{2}\\int_\\alpha^\\beta (r_{\\text{outer}}^2 - r_{\\text{inner}}^2)\\,d\\theta$. For **polar arc length**, integrate $L = \\int_\\alpha^\\beta \\sqrt{r^2 + (dr/d\\theta)^2}\\,d\\theta$.',
  },

  // ===== COMPLEX NUMBERS (pp. 42-45) =====
  {
    id: 'frq-complex-div',
    section: 'Complex',
    group: 'Complex',
    title: 'Complex Arithmetic, Powers of $i$ & Conjugate Division',
    notesPages: 'p. 42',
    examplePrompt: 'Simplify $i^{27}$ and divide $\\frac{-1 + 3i}{2 + 5i}$ into $a + bi$ form.',
    keyPoints: [
      {
        label: 'Cycle powers of $i$ modulo $4$ ($i^1=i, i^2=-1, i^3=-i, i^4=1$)',
        patterns: ['mod\\s*4', 'divide.*4', 'i\\^2\\s*=\\s*-1', 'i\\^4\\s*=\\s*1', 'cycle', 'pattern'],
      },
      {
        label: 'Multiply numerator and denominator by the complex conjugate ($c - di$) so $z\\bar{z} = |z|^2 = c^2 + d^2$',
        patterns: ['conjugate', 'a\\s*-\\s*bi', 'c\\s*-\\s*di', '2\\s*-\\s*5i', 'z\\s*bar'],
      },
    ],
    generalApproach:
      'Reduce powers of $i$ using $i^4 = 1$ ($i^2 = -1, i^3 = -i$). For complex division $\\frac{z}{w}$, multiply top and bottom by the **complex conjugate** $\\bar{w} = c - di$ so the denominator becomes real ($w\\bar{w} = c^2 + d^2$), then split into $a + bi$.',
  },
  {
    id: 'frq-complex-polar-demoivre',
    section: 'Complex',
    group: 'Complex',
    title: 'Polar Form, Multiply/Divide & De Moivre’s Theorem',
    notesPages: 'pp. 43–44',
    examplePrompt: 'Write $z = a + bi$ in polar form, compute $zw$, $z/w$, and $z^n$.',
    keyPoints: [
      {
        label: 'Convert to polar $z = r(\\cos\\theta + i\\sin\\theta) = r\\,\\text{cis}\\,\\theta$ using $r = \\sqrt{a^2+b^2}$ and $\\theta = \\arctan(b/a)$ (quadrant)',
        patterns: ['r\\s*=\\s*sqrt', 'a\\^2\\s*\\+\\s*b\\^2', 'cis', 'cos.*\\+\\s*i\\s*sin', 'arctan', 'modulus'],
      },
      {
        label: 'Multiply moduli & add angles for $zw$ (divide/subtract for $z/w$); De Moivre: $z^n = r^n(\\cos n\\theta + i\\sin n\\theta)$',
        patterns: ['add angle', 'subtract angle', 'de\\s*moivre', 'r\\^n', 'n\\s*theta', 'nθ'],
      },
    ],
    generalApproach:
      'Find modulus $r = \\sqrt{a^2 + b^2}$ and argument $\\theta$ (from $\\tan\\theta = b/a$ in the right quadrant) to write $z = r\\,\\text{cis}\\,\\theta$. To multiply, multiply $r$\'s and **add angles**; to divide, divide $r$\'s and **subtract angles**; for powers, use **De Moivre\'s Theorem**: $z^n = r^n(\\cos(n\\theta) + i\\sin(n\\theta))$.',
  },
  {
    id: 'frq-complex-roots',
    section: 'Complex',
    group: 'Complex',
    title: '$n^{\\text{th}}$ Roots of a Complex Number',
    notesPages: 'pp. 44–45',
    examplePrompt: 'Find all $4$ fourth roots $\\sqrt[4]{1 + i}$.',
    keyPoints: [
      {
        label: 'Convert $z$ to polar form $r\\,\\text{cis}\\,\\theta$ first',
        patterns: ['polar', 'cis', 'r\\s*=.*sqrt', 'theta'],
      },
      {
        label: 'Take $r^{1/n}$ for each root\'s modulus and angle $\\frac{\\theta + 2k\\pi}{n}$ for $k = 0, 1, \\dots, n - 1$',
        patterns: ['r\\^\\{?1/n', '2k\\s*pi', '2\\s*pi\\s*k', '/\\s*n', 'k\\s*=\\s*0', 'distinct'],
      },
    ],
    generalApproach:
      '1) Write $z$ in polar form $r\\,\\text{cis}\\,\\theta$. 2) Each root has modulus $\\tilde{r} = r^{1/n}$ and angle $\\tilde{\\theta}_k = \\frac{\\theta + 2k\\pi}{n}$ for $k = 0, 1, \\dots, n-1$. 3) Write all $n$ roots $w_k = r^{1/n}\\left[\\cos\\left(\\frac{\\theta+2k\\pi}{n}\\right) + i\\sin\\left(\\frac{\\theta+2k\\pi}{n}\\right)\\right]$.',
  },
  {
    id: 'frq-complex-euler',
    section: 'Complex',
    group: 'Complex',
    title: 'Complex Exponentials & Euler’s Formula',
    notesPages: 'p. 45',
    examplePrompt: 'Evaluate $e^{x + iy}$ (and recall Euler\'s identity $e^{i\\pi} + 1 = 0$).',
    keyPoints: [
      {
        label: 'Apply Euler’s Formula: $e^{iy} = \\cos y + i\\sin y = \\text{cis}\\,y$',
        patterns: ['euler', 'cos.*\\+\\s*i\\s*sin', 'cis'],
      },
      {
        label: 'Split $e^{x + iy} = e^x \\cdot e^{iy} = e^x(\\cos y + i\\sin y)$',
        patterns: ['e\\^x', 'split', 'real.*imag'],
      },
    ],
    generalApproach:
      'Use **Euler’s Formula** $e^{iy} = \\cos y + i\\sin y = \\text{cis}\\,y$. For a general complex exponent, factor out the real part: $e^{x + iy} = e^x e^{iy} = e^x(\\cos y + i\\sin y)$.',
  },
];
