export interface SubunitDef {
  id: string;            // e.g. "1.1", "6.1"
  title: string;         // e.g. "Linear Systems & Row Reduction"
  targetCorrect: number; // number of correct questions required to advance
}

export interface UnitDef {
  unit: number;
  title: string;
  subunits: SubunitDef[];
  quizQuestionCount: number;
  quizPassRatio: number;
}

export const CURRICULUM: UnitDef[] = [
  {
    unit: 1,
    title: 'Linear Systems',
    subunits: [
      { id: '1.1', title: 'Systems, REF/RREF & Row Reduction', targetCorrect: 4 },
    ],
    quizQuestionCount: 4,
    quizPassRatio: 0.75,
  },
  {
    unit: 2,
    title: 'Vectors, Span & Independence',
    subunits: [
      { id: '2.1', title: 'Vectors & Linear Combinations', targetCorrect: 3 },
      { id: '2.2', title: 'Span', targetCorrect: 4 },
      { id: '2.3', title: 'Linear Independence', targetCorrect: 3 },
    ],
    quizQuestionCount: 5,
    quizPassRatio: 0.75,
  },
  {
    unit: 3,
    title: 'Transformations, Matrices & Markov',
    subunits: [
      { id: '3.1', title: 'Linear Transformations', targetCorrect: 4 },
      { id: '3.2', title: 'Matrix Algebra & Encryption', targetCorrect: 3 },
      { id: '3.3', title: 'Matrix Inverses', targetCorrect: 4 },
      { id: '3.4', title: 'LU & Permuted LU Factorization', targetCorrect: 3 },
      { id: '3.5', title: 'Markov Chains', targetCorrect: 4 },
    ],
    quizQuestionCount: 6,
    quizPassRatio: 0.75,
  },
  {
    unit: 4,
    title: 'Subspaces, Basis & Dimension',
    subunits: [
      { id: '4.1', title: 'Subspaces of Rⁿ', targetCorrect: 3 },
      { id: '4.2', title: 'Basis & Dimension', targetCorrect: 3 },
      { id: '4.3', title: 'Row, Column, Null Space & Rank', targetCorrect: 4 },
      { id: '4.4', title: 'Change of Basis', targetCorrect: 3 },
    ],
    quizQuestionCount: 6,
    quizPassRatio: 0.75,
  },
  {
    unit: 5,
    title: 'Determinants & Cramer’s Rule',
    subunits: [
      { id: '5.1', title: 'Cofactor Expansion & Adjugate', targetCorrect: 3 },
      { id: '5.2', title: 'Properties of Determinants', targetCorrect: 4 },
      { id: '5.3', title: 'Cramer’s Rule', targetCorrect: 3 },
    ],
    quizQuestionCount: 5,
    quizPassRatio: 0.75,
  },
  {
    unit: 6,
    title: 'Eigenvalues & Diagonalization',
    subunits: [
      { id: '6.1', title: 'Eigenvalues & Eigenvectors', targetCorrect: 4 },
      { id: '6.2', title: 'Diagonalization & Matrix Powers', targetCorrect: 3 },
    ],
    quizQuestionCount: 5,
    quizPassRatio: 0.75,
  },
  {
    unit: 7,
    title: 'Abstract Vector Spaces',
    subunits: [
      { id: '7.1', title: 'Vector Spaces & Subspaces', targetCorrect: 3 },
    ],
    quizQuestionCount: 3,
    quizPassRatio: 0.75,
  },
  {
    unit: 8,
    title: 'Orthogonality, SVD & Least Squares',
    subunits: [
      { id: '8.1', title: 'Dot Product, Orthogonal Sets & S⊥', targetCorrect: 4 },
      { id: '8.2', title: 'Projections & Gram–Schmidt', targetCorrect: 4 },
      { id: '8.3', title: 'Symmetric Orthogonal Diagonalization', targetCorrect: 3 },
      { id: '8.4', title: 'Singular Value Decomposition (SVD)', targetCorrect: 4 },
      { id: '8.5', title: 'Least-Squares Regression', targetCorrect: 3 },
    ],
    quizQuestionCount: 6,
    quizPassRatio: 0.75,
  },
  {
    unit: 10,
    title: 'Inner Products & Quadratic Forms',
    subunits: [
      { id: '10.1', title: 'Inner Product Spaces', targetCorrect: 4 },
      { id: '11.1', title: 'Quadratic Forms & Definiteness', targetCorrect: 4 },
    ],
    quizQuestionCount: 5,
    quizPassRatio: 0.75,
  },
];
