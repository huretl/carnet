// Palette : lumière de piscine à 6 h du matin — bleu d'encre profond,
// et une couleur par discipline tirée de son propre matériau.
export const C = {
  bg: '#0E1119',
  surface: '#161B27',
  surface2: '#1D2331',
  line: '#2A3143',
  text: '#E9EDF6',
  dim: '#8A93A8',
  faint: '#5B6479',
  natation: '#2ED3C6', // eau chlorée
  course: '#FF8A3D', // piste en tartan
  muscu: '#A8B4FF', // acier
  danger: '#FF6B6B',
};

// Sur Android ces trois familles sont toujours présentes.
export const MONO = 'monospace'; // les chiffres : chronomètre
export const COND = 'sans-serif-condensed'; // les étiquettes : carnet
export const SANS = 'sans-serif';

export const SPORTS = {
  natation: { key: 'natation', label: 'Natation', color: C.natation },
  course: { key: 'course', label: 'Course', color: C.course },
  muscu: { key: 'muscu', label: 'Muscu', color: C.muscu },
};

export const SPORT_KEYS = ['natation', 'course', 'muscu'];

export const label = {
  fontFamily: COND,
  fontSize: 11,
  letterSpacing: 1.6,
  textTransform: 'uppercase',
  color: C.dim,
};
