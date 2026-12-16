export interface SubunitDef {
  id: string;            // e.g. "1.1", "6.1"
  title: string;         // e.g. "Linear Systems & Row Reduction"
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
      { id: '1.1', title: 'Systems, REF/RREF & Row Reduction' },
    ],
    quizQuestionCount: 4,
    quizPassRatio: 0.75,
  },
  {
    unit: 2,
    title: 'Vectors, Span & Independence',
    subunits: [
      { id: '2.1', title: 'Vectors & Linear Combinations' },
      { id: '2.2', title: 'Span' },
      { id: '2.3', title: 'Linear Independence' },
    ],
    quizQuestionCount: 5,
    quizPassRatio: 0.75,
  },
  {
    unit: 3,
    title: 'Transformations, Matrices & Markov',
    subunits: [
      { id: '3.1', title: 'Linear Transformations' },
      { id: '3.2', title: 'Matrix Algebra & Encryption' },
      { id: '3.3', title: 'Matrix Inverses' },
      { id: '3.4', title: 'LU & Permuted LU Factorization' },
      { id: '3.5', title: 'Markov Chains' },
    ],
    quizQuestionCount: 6,
    quizPassRatio: 0.75,
  },
  {
    unit: 4,
    title: 'Subspaces, Basis & Dimension',
    subunits: [
      { id: '4.1', title: 'Subspaces of Rⁿ' },
      { id: '4.2', title: 'Basis & Dimension' },
      { id: '4.3', title: 'Row, Column, Null Space & Rank' },
      { id: '4.4', title: 'Change of Basis' },
    ],
    quizQuestionCount: 6,
    quizPassRatio: 0.75,
  },
  {
    unit: 5,
    title: 'Determinants & Cramer’s Rule',
    subunits: [
      { id: '5.1', title: 'Cofactor Expansion & Adjugate' },
      { id: '5.2', title: 'Properties of Determinants' },
      { id: '5.3', title: 'Cramer’s Rule' },
    ],
    quizQuestionCount: 5,
    quizPassRatio: 0.75,
  },
  {
    unit: 6,
    title: 'Eigenvalues & Diagonalization',
    subunits: [
      { id: '6.1', title: 'Eigenvalues & Eigenvectors' },
      { id: '6.2', title: 'Diagonalization & Matrix Powers' },
    ],
    quizQuestionCount: 5,
    quizPassRatio: 0.75,
  },
  {
    unit: 7,
    title: 'Abstract Vector Spaces',
    subunits: [
      { id: '7.1', title: 'Vector Spaces & Subspaces' },
    ],
    quizQuestionCount: 3,
    quizPassRatio: 0.75,
  },
  {
    unit: 8,
    title: 'Orthogonality, SVD & Least Squares',
    subunits: [
      { id: '8.1', title: 'Dot Product, Orthogonal Sets & S⊥' },
      { id: '8.2', title: 'Projections & Gram–Schmidt' },
      { id: '8.3', title: 'Symmetric Orthogonal Diagonalization' },
      { id: '8.4', title: 'Singular Value Decomposition (SVD)' },
      { id: '8.5', title: 'Least-Squares Regression' },
    ],
    quizQuestionCount: 6,
    quizPassRatio: 0.75,
  },
  {
    unit: 10,
    title: 'Inner Products & Quadratic Forms',
    subunits: [
      { id: '10.1', title: 'Inner Product Spaces' },
      { id: '11.1', title: 'Quadratic Forms & Definiteness' },
    ],
    quizQuestionCount: 5,
    quizPassRatio: 0.75,
  },
];
