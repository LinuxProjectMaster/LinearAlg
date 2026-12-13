export interface SubunitDef {
  id: string;        // e.g. "6.3"
  title: string;     // e.g. "Volumes by Cylindrical Shells"
  targetCorrect: number; // number of correct questions required to advance
}

export interface UnitDef {
  unit: number;
  title: string;
  subunits: SubunitDef[];
  quizQuestionCount: number;
  quizPassRatio: number; // e.g. 0.75
}

export const CURRICULUM: UnitDef[] = [
  {
    unit: 6,
    title: 'Applications of Integration',
    subunits: [
      { id: '6.3', title: 'Volumes by Cylindrical Shells', targetCorrect: 4 },
      { id: '6.4', title: 'Work', targetCorrect: 4 },
    ],
    quizQuestionCount: 5,
    quizPassRatio: 0.75,
  },
  {
    unit: 7,
    title: 'Techniques of Integration',
    subunits: [
      { id: '7.1', title: 'Integration by Parts', targetCorrect: 4 },
      { id: '7.2', title: 'Trigonometric Integrals', targetCorrect: 4 },
      { id: '7.3', title: 'Trigonometric Substitution', targetCorrect: 4 },
      { id: '7.4', title: 'Integration of Rational Functions', targetCorrect: 4 },
      { id: '7.5', title: 'Strategy for Integration', targetCorrect: 4 },
      { id: '7.7', title: 'Approximate Integration', targetCorrect: 3 },
      { id: '7.8', title: 'Improper Integrals', targetCorrect: 4 },
    ],
    quizQuestionCount: 7,
    quizPassRatio: 0.75,
  },
  {
    unit: 8,
    title: 'Further Applications of Integration',
    subunits: [
      { id: '8.1', title: 'Arc Length', targetCorrect: 3 },
      { id: '8.2', title: 'Surface Area of Revolution', targetCorrect: 4 },
      { id: '8.3a', title: 'Hydrostatic Pressure and Force', targetCorrect: 4 },
      { id: '8.3b', title: 'Moments and Centers of Mass', targetCorrect: 4 },
    ],
    quizQuestionCount: 6,
    quizPassRatio: 0.75,
  },
  {
    unit: 10,
    title: 'Parametric Equations & Polar Coordinates',
    subunits: [
      { id: '10.1', title: 'Curves Defined by Parametric Equations', targetCorrect: 4 },
      { id: '10.2', title: 'Calculus with Parametric Curves', targetCorrect: 4 },
      { id: '10.3', title: 'Polar Coordinates', targetCorrect: 4 },
      { id: '10.4', title: 'Calculus in Polar Coordinates', targetCorrect: 4 },
    ],
    quizQuestionCount: 6,
    quizPassRatio: 0.75,
  },
  {
    unit: 11,
    title: 'Infinite Sequences & Series',
    subunits: [
      { id: '11.1', title: 'Sequences', targetCorrect: 4 },
      { id: '11.2', title: 'Series', targetCorrect: 4 },
      { id: '11.3', title: 'The Integral Test', targetCorrect: 3 },
      { id: '11.4', title: 'The Comparison Tests', targetCorrect: 4 },
      { id: '11.5', title: 'Alternating Series & Absolute Convergence', targetCorrect: 4 },
      { id: '11.6', title: 'The Ratio and Root Tests', targetCorrect: 4 },
      { id: '11.7', title: 'Strategy for Testing Series', targetCorrect: 4 },
      { id: '11.8', title: 'Power Series', targetCorrect: 4 },
      { id: '11.9', title: 'Representations of Functions as Power Series', targetCorrect: 4 },
      { id: '11.10', title: 'Taylor and Maclaurin Series', targetCorrect: 5 },
      { id: '11.11', title: 'Applications of Taylor Polynomials', targetCorrect: 3 },
    ],
    quizQuestionCount: 8,
    quizPassRatio: 0.75,
  },
];
