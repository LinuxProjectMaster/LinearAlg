import type { NotesFrqItem } from '../lib/frqGrader';

export const NOTES_FRQ_ITEMS: NotesFrqItem[] = [
  // ===== EXAM 1: Ch 1, 2.1-2.3, 3.1 =====
  {
    id: 'frq-1.1-rref',
    section: '1.1',
    group: 'Exam 1',
    title: 'Solve $A\\vec{x}=\\vec{b}$ in Parametric Vector Form',
    notesPages: 'Ch. 1',
    examplePrompt: 'Solve $A\\vec{x} = \\vec{b}$ and describe the solution set when $A$ is $3\\times 5$.',
    keyPoints: [
      {
        label: 'Form augmented matrix $[A \\mid \\vec{b}]$ and row-reduce to RREF',
        patterns: ['augment', 'rref', 'row reduc', 'echelon', 'gauss'],
      },
      {
        label: 'Identify pivot vs. free variables and write $\\vec{x} = \\vec{p} + t\\vec{v}_1 + s\\vec{v}_2$',
        patterns: ['pivot', 'free', 'paramet', 'back.?substit'],
      },
    ],
    generalApproach:
      'Form the augmented matrix $[A \\mid \\vec{b}]$ and row-reduce to **RREF**. Check for a pivot in the augmented column (inconsistent). Otherwise assign free parameters to non-pivot columns and back-substitute to write $\\vec{x}$ in parametric form.',
  },
  {
    id: 'frq-2.2-span',
    section: '2.2',
    group: 'Exam 1',
    title: 'Check if $\\vec{u} \\in \\operatorname{span}\\{\\vec{v}_1, \\dots, \\vec{v}_k\\}$',
    notesPages: '§2.2',
    examplePrompt: 'Find all values of $h$ such that $\\vec{u} = [0, h, 1]^T$ does not belong to $\\operatorname{span}\\{\\vec{v}_1, \\vec{v}_2\\}$.',
    keyPoints: [
      {
        label: 'Set up the augmented matrix $[\\vec{v}_1\\;\\vec{v}_2\\mid \\vec{u}]$ and row-reduce',
        patterns: ['augment', 'row reduc', 'echelon', '\\[.*\\|'],
      },
      {
        label: 'Check consistency: $\\vec{u} \\notin \\operatorname{span}$ iff the system is inconsistent ($[0\\;\\cdots\\;0 \\mid c]$ with $c \\ne 0$)',
        patterns: ['inconsistent', 'consistent', '0\\s*=\\s*', 'pivot.*last', 'not equal|!=|≠'],
      },
    ],
    generalApproach:
      '$\\vec{u} \\in \\operatorname{span}\\{\\vec{v}_1, \\dots, \\vec{v}_k\\}$ iff $[\\vec{v}_1\\;\\cdots\\;\\vec{v}_k \\mid \\vec{u}]$ is consistent. Row-reduce to echelon form and inspect any zero-coefficient row $[0\\;\\cdots\\;0 \\mid c(h)]$; it is outside the span when $c(h) \\neq 0$.',
  },
  {
    id: 'frq-3.1-preimage',
    section: '3.1',
    group: 'Exam 1',
    title: 'Standard Matrix, 1-to-1, Onto & Preimage',
    notesPages: '§3.1',
    examplePrompt: 'Given $T(\\vec{x})$ as a formula, find its standard matrix $A$, test if $T$ is 1-1 / onto, and find the preimage of $\\vec{w}$.',
    keyPoints: [
      {
        label: 'Build $A = [T(\\vec{e}_1)\\;\\cdots\\;T(\\vec{e}_n)]$ and check pivot positions',
        patterns: ['standard matrix', 't\\(e', 'columns', 'pivot'],
      },
      {
        label: '1-1 $\\iff$ pivot in every column; onto $\\iff$ pivot in every row; preimage solves $A\\vec{x}=\\vec{w}$',
        patterns: ['every column|col', 'every row', 'ax\\s*=\\s*w', 'augment', 'unique'],
      },
    ],
    generalApproach:
      'Write $A = [T(\\vec{e}_1)\\;\\cdots\\;T(\\vec{e}_n)]$. $T$ is **one-to-one** iff every column of $A$ has a pivot ($A\\vec{x}=\\vec{0}$ has only $\\vec{0}$), and **onto** iff every row has a pivot. Find preimages of $\\vec{w}$ by solving $A\\vec{x} = \\vec{w}$.',
  },

  // ===== EXAM 2: 3.2-3.3, 4.1-4.4, 5.1-5.3 =====
  {
    id: 'frq-4.1-subspace',
    section: '4.1',
    group: 'Exam 2',
    title: 'Verify Whether $S$ Is a Subspace',
    notesPages: '§4.1, §7.1',
    examplePrompt: 'Provide sufficient evidence to show whether $S = \\{[a, b]^T \\mid b = |a|\\}$ or $S = \\{[a-b, a+2b]^T\\}$ is a subspace.',
    keyPoints: [
      {
        label: 'Check the 3 subspace conditions: $\\vec{0}\\in S$, closed under addition, closed under scalar mult (or write as a span/null space)',
        patterns: ['zero|0', 'addition|u\\s*\\+\\s*v', 'scalar|c\\s*u', 'span', 'null'],
      },
      {
        label: 'To disprove, give a concrete counterexample (e.g. $\\vec{u}+\\vec{v}\\notin S$ or $c\\vec{u}\\notin S$)',
        patterns: ['counterexample', 'not closed', 'not in', '\\\\notin'],
      },
    ],
    generalApproach:
      'Either rewrite $S$ as a **span** or **null space** (automatically a subspace), or test (1) $\\vec{0}\\in S$, (2) $\\vec{u}+\\vec{v}\\in S$, (3) $c\\vec{u}\\in S$. To prove it is **not** a subspace, give an explicit numerical counterexample.',
  },
  {
    id: 'frq-4.3-spaces',
    section: '4.3',
    group: 'Exam 2',
    title: 'Bases for $\\operatorname{Row}(A)$, $\\operatorname{Col}(A)$, and $\\operatorname{Null}(A)$',
    notesPages: '§4.3',
    examplePrompt: 'Given $A$ and $\\operatorname{rref}(A)$, find bases and dimensions for $\\operatorname{Row}(A)$, $\\operatorname{Col}(A)$, and $\\operatorname{Null}(A)$.',
    keyPoints: [
      {
        label: '$\\operatorname{Row}(A)$: nonzero rows of $\\operatorname{rref}(A)$; $\\operatorname{Col}(A)$: pivot columns of the **original** matrix $A$',
        patterns: ['row', 'col', 'original', 'pivot col'],
      },
      {
        label: '$\\operatorname{Null}(A)$: solve $\\operatorname{rref}(A)\\vec{x}=\\vec{0}$ in parametric vector form; $\\operatorname{rank}+\\operatorname{nullity}=n$',
        patterns: ['null', 'free', 'paramet', 'rank.*nullity|dim'],
      },
    ],
    generalApproach:
      'Take the nonzero rows of $\\operatorname{rref}(A)$ for a basis of $\\operatorname{Row}(A)$, the **corresponding pivot columns of the original matrix $A$** for $\\operatorname{Col}(A)$, and the parametric direction vectors of $\\operatorname{rref}(A)\\vec{x}=\\vec{0}$ for $\\operatorname{Null}(A)$.',
  },
  {
    id: 'frq-5.2-det-cramer',
    section: '5.2–5.3',
    group: 'Exam 2',
    title: 'Determinant Row Operations & Cramer’s Rule',
    notesPages: '§5.2–5.3',
    examplePrompt: 'Given $\\det(B)$, find $\\det(A)$ using row/column operations, or solve for $x_i$ using Cramer’s Rule.',
    keyPoints: [
      {
        label: 'Track row ops: swap multiplies $\\det$ by $-1$, scaling a row by $k$ multiplies by $k$, row replacement leaves $\\det$ unchanged',
        patterns: ['swap|interchange|-1|negate', 'scale|multiply.*k', 'replac|add.*multiple|unchanged'],
      },
      {
        label: 'Cofactor expand along a row/col with zeros, and apply $x_i = \\det(A_i)/\\det(A)$ for Cramer’s Rule',
        patterns: ['cofactor|expand', 'cramer', 'det\\(a_?[0-9i]\\)/det', 'replace.*col'],
      },
    ],
    generalApproach:
      'Relate matrices via row swaps ($\\times -1$), row scaling ($\\times k$), and row additions ($\\times 1$); use cofactor expansion on sparse rows/columns and $\\det(AB)=\\det(A)\\det(B)$. For Cramer’s Rule, $x_i = \\frac{\\det(A_i)}{\\det(A)}$.',
  },

  // ===== EXAM 3: 3.4, 6.1-6.2, 8.1-8.5 =====
  {
    id: 'frq-6.1-eigen',
    section: '6.1–6.2',
    group: 'Exam 3',
    title: 'Eigenvalues, Eigenspaces & Diagonalization ($PDP^{-1}$)',
    notesPages: '§6.1–6.2',
    examplePrompt: 'Find all eigenvalues and eigenspaces of $A$, and determine if $A = PDP^{-1}$.',
    keyPoints: [
      {
        label: 'Solve the characteristic equation $\\det(A - \\lambda I) = 0$ for eigenvalues $\\lambda$',
        patterns: ['det\\(a\\s*-\\s*\\\\?lambda\\s*i\\)', 'characteristic', 'eigenvalue'],
      },
      {
        label: 'For each $\\lambda$, find a basis of $E_\\lambda = \\operatorname{Null}(A - \\lambda I)$ and place into $P$ if total independent eigenvectors $= n$',
        patterns: ['null\\(a\\s*-\\s*lambda', '\\(a\\s*-\\s*lambda\\s*i\\)', 'eigenspace', 'e_?lambda', 'p\\s*=|pdp|columns of p', 'multiplic'],
      },
    ],
    generalApproach:
      'Solve $\\det(A - \\lambda I) = 0$ for eigenvalues. For each $\\lambda$, solve $(A - \\lambda I)\\vec{x}=\\vec{0}$ to get a basis of $E_\\lambda$. $A$ is diagonalizable iff all bases combine to $n$ linearly independent vectors (form columns of $P$, matching eigenvalues in $D$).',
  },
  {
    id: 'frq-8.1-orthcomp',
    section: '8.1',
    group: 'Exam 3',
    title: 'Find a Basis of Orthogonal Complement $S^\\perp$',
    notesPages: '§8.1',
    examplePrompt: 'Given $S = \\operatorname{Span}\\{\\vec{v}_1, \\vec{v}_2\\} \\subseteq \\mathbb{R}^4$, find a basis of $S^\\perp$.',
    keyPoints: [
      {
        label: 'Use $\\vec{x} \\in S^\\perp \\iff \\vec{v}_1 \\cdot \\vec{x} = 0$ and $\\vec{v}_2 \\cdot \\vec{x} = 0$',
        patterns: ['dot|\\\\cdot', '=\\s*0', 'orthogonal', 'null'],
      },
      {
        label: 'Form matrix $A$ with $\\vec{v}_i^T$ as rows and find a basis of $\\operatorname{Null}(A)$ via RREF',
        patterns: ['rref|row reduc', 'free', 'basis', 'null'],
      },
    ],
    generalApproach:
      'Put the spanning vectors of $S$ as **rows** of a matrix $M$ so $S^\\perp = \\operatorname{Null}(M)$. Row-reduce $M\\vec{x}=\\vec{0}$ to RREF and extract the parametric basis vectors.',
  },
  {
    id: 'frq-8.2-gs',
    section: '8.2–8.3',
    group: 'Exam 3',
    title: 'Gram–Schmidt & Symmetric Orthogonal Diagonalization',
    notesPages: '§8.2–8.3',
    examplePrompt: 'Apply Gram–Schmidt to a basis and construct an orthogonal matrix $Q$ such that $A = QDQ^T$.',
    keyPoints: [
      {
        label: 'Gram–Schmidt: $\\vec{w}_1 = \\vec{a}_1$, $\\vec{w}_k = \\vec{a}_k - \\sum_{j<k} \\frac{\\vec{a}_k\\cdot\\vec{w}_j}{\\vec{w}_j\\cdot\\vec{w}_j}\\vec{w}_j$',
        patterns: ['gram', 'proj', 'w_?1', 'w_?2', 'dot'],
      },
      {
        label: 'Normalize each orthogonal eigenvector ($\\vec{q}_i = \\vec{w}_i/\\|\\vec{w}_i\\|$) to form $Q$ with $Q^{-1}=Q^T$',
        patterns: ['normaliz', 'unit', 'length|norm', 'q\\^t|q\\^\\{-1\\}'],
      },
    ],
    generalApproach:
      'Find eigenspaces of symmetric $A$ (distinct eigenspaces are automatically orthogonal). Apply **Gram–Schmidt** inside any multi-dimensional eigenspace, **normalize** every vector to unit length, and assemble them as columns of $Q$ matching $D$.',
  },
  {
    id: 'frq-8.5-ls',
    section: '8.5',
    group: 'Exam 3',
    title: 'Least-Squares Regression via Normal Equations',
    notesPages: '§8.5',
    examplePrompt: 'Find the best-fit line $y = c_0 + c_1 x$ for a set of data points.',
    keyPoints: [
      {
        label: 'Set up overdetermined system $A\\vec{c} = \\vec{y}$ from data points',
        patterns: ['a\\s*(?:vec\\{?)?c\\}?\\s*=', 'overdetermined', 'matrix a', 'design', 'data point', 'model'],
      },
      {
        label: 'Form and solve the normal equation $A^T A \\vec{c} = A^T \\vec{y}$',
        patterns: ['normal', 'a\\^t\\s*a', 'a\\^t\\s*y'],
      },
    ],
    generalApproach:
      'Plug each data point $(x_i, y_i)$ into the model to write $A\\vec{c} = \\vec{y}$, compute $A^T A$ and $A^T\\vec{y}$, and solve the **normal equation** $A^T A \\vec{c} = A^T\\vec{y}$ for $\\hat{\\vec{c}}$.',
  },

  // ===== POST-EXAM 3: 3.5, 8.4, 10.1, 11.1 =====
  {
    id: 'frq-3.5-markov',
    section: '3.5',
    group: 'Post-Exam 3',
    title: 'Markov Chains & Steady-State Vectors',
    notesPages: '§3.5',
    examplePrompt: 'Find the state vector $\\vec{x}_1$ and the steady-state probability vector of a stochastic matrix $A$.',
    keyPoints: [
      {
        label: 'Compute $\\vec{x}_{k+1} = A\\vec{x}_k$ and check regularity ($A^k > 0$ for some $k$) for unique convergence',
        patterns: ['a\\s*x_?0', 'stochastic', 'regular', 'a\\^k'],
      },
      {
        label: 'Solve $(A - I)\\vec{x} = \\vec{0}$ and normalize so entries sum to $1$',
        patterns: ['\\(a\\s*-\\s*i\\)', 'ax\\s*=\\s*x', 'sum.*1', 'probabilit'],
      },
    ],
    generalApproach:
      'Form the column-stochastic matrix $A$ (columns sum to $1$). Advance states via $\\vec{x}_{k+1} = A\\vec{x}_k$. To find the steady-state vector, solve $(A - I)\\vec{x} = \\vec{0}$ and scale so the entries are nonnegative and sum to $1$.',
  },
  {
    id: 'frq-8.4-svd',
    section: '8.4',
    group: 'Post-Exam 3',
    title: 'Compute Singular Value Decomposition ($A = U\\Sigma V^T$)',
    notesPages: '§8.4',
    examplePrompt: 'Find the SVD $A = U\\Sigma V^T$ of an $n\\times m$ matrix $A$.',
    keyPoints: [
      {
        label: 'Orthogonally diagonalize $A^T A$ to get orthonormal eigenvectors $V$ and singular values $\\sigma_i = \\sqrt{\\lambda_i}$',
        patterns: ['a\\^t\\s*a', 'sigma|singular', 'sqrt', 'diagonaliz'],
      },
      {
        label: 'Compute $\\vec{u}_i = \\frac{1}{\\sigma_i} A\\vec{v}_i$ for $\\sigma_i > 0$, then extend using $\\operatorname{Null}(A^T)$ to complete $U$',
        patterns: ['1/\\\\?sigma', 'a\\s*v_?i', 'null\\(a\\^t\\)', 'col\\(a\\)\\^\\\\?perp'],
      },
    ],
    generalApproach:
      '1) Orthogonally diagonalize $A^T A$ to obtain $V$ and eigenvalues $\\lambda_1 \\ge \\dots \\ge \\lambda_m \\ge 0$. 2) Set $\\sigma_i = \\sqrt{\\lambda_i}$ in $\\Sigma_{n\\times m}$. 3) Compute $\\vec{u}_i = \\frac{1}{\\sigma_i}A\\vec{v}_i$ for positive $\\sigma_i$, and complete $U$ using an orthonormal basis of $\\operatorname{Null}(A^T)$.',
  },
  {
    id: 'frq-10.1-inner',
    section: '10.1',
    group: 'Post-Exam 3',
    title: 'Inner Product Axioms, Norm & Projection',
    notesPages: '§10.1',
    examplePrompt: 'Verify whether $\\langle \\vec{u}, \\vec{v} \\rangle$ is an inner product and compute $\\operatorname{proj}_{\\vec{v}}\\vec{u}$.',
    keyPoints: [
      {
        label: 'Check all 4 axioms: symmetry, additivity, homogeneity, and positivity ($\\langle \\vec{u},\\vec{u}\\rangle \\ge 0$ and $=0 \\iff \\vec{u}=\\vec{0}$)',
        patterns: ['symmetr', 'additiv|linear', 'positiv', 'axiom', '0.*only'],
      },
      {
        label: 'Use $\\|\\vec{u}\\| = \\sqrt{\\langle \\vec{u}, \\vec{u} \\rangle}$ and $\\operatorname{proj}_{\\vec{v}}\\vec{u} = \\frac{\\langle \\vec{u}, \\vec{v} \\rangle}{\\langle \\vec{v}, \\vec{v} \\rangle}\\vec{v}$',
        patterns: ['sqrt', 'proj', '\\\\langle', 'norm'],
      },
    ],
    generalApproach:
      'Check symmetry, linearity, and especially **positivity** ($\\langle \\vec{u}, \\vec{u} \\rangle = 0 \\Rightarrow \\vec{u}=\\vec{0}$). Replace dot products with $\\langle \\cdot, \\cdot \\rangle$ in norms, orthogonality ($\\langle \\vec{u}, \\vec{v} \\rangle = 0$), and projections.',
  },
  {
    id: 'frq-11.1-quad',
    section: '11.1',
    group: 'Post-Exam 3',
    title: 'Quadratic Forms, Principal Axes & Definiteness',
    notesPages: '§11.1',
    examplePrompt: 'Find the symmetric matrix $A$ of $Q(\\vec{x})$, eliminate cross terms via $\\vec{y}=P^T\\vec{x}$, and classify $Q$.',
    keyPoints: [
      {
        label: 'Build symmetric $A$ with $x_i^2$ coeffs on diagonal and half of each $x_i x_j$ coeff in $(i,j)$ and $(j,i)$',
        patterns: ['symmetric', 'half|/2', 'diagonal', 'cross'],
      },
      {
        label: 'Orthogonally diagonalize $A = PDP^T$ (Principal Axes); classify by signs of eigenvalues (all $>0$ pos def, all $<0$ neg def, mixed indef)',
        patterns: ['eigenvalue', 'positive definite', 'negative definite', 'indefinite', 'principal'],
      },
    ],
    generalApproach:
      'Write $Q(\\vec{x}) = \\vec{x}^T A \\vec{x}$ with symmetric $A$ (split cross-terms equally between $a_{ij}$ and $a_{ji}$). By the Principal Axes Theorem, $\\vec{y}=P^T\\vec{x}$ gives $Q = \\sum \\lambda_i y_i^2$, so eigenvalue signs determine definiteness.',
  },
];
