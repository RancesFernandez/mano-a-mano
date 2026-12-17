export const CATEGORIES = [
  { id: 'objetos', label: 'Herramientas y objetos' },
  { id: 'ayuda', label: 'Ayuda puntual' },
  { id: 'clases', label: 'Clases y consejos' },
  { id: 'transporte', label: 'Transporte' },
  { id: 'mascotas', label: 'Mascotas' },
  { id: 'varios', label: 'Varios' },
];
export const MODES = [
  { id: 'prestamo', label: 'Préstamo' },
  { id: 'intercambio', label: 'Intercambio' },
  { id: 'regalo', label: 'Regalo / favor' },
];
// Sugerencias para el campo "barrio" (el campo admite texto libre). Reemplazalas por los de tu zona.
export const BARRIOS = ['Centro', 'Norte', 'Sur', 'Este', 'Oeste'];
export const REPORT_REASONS = [
  { id: 'prohibido', label: 'Cosa o servicio no permitido' },
  { id: 'estafa', label: 'Parece una estafa' },
  { id: 'ofensivo', label: 'Contenido ofensivo' },
  { id: 'fantasma', label: 'Anuncio fantasma / ya no está disponible' },
  { id: 'otro', label: 'Otro motivo' },
];
export const REVIEW_TAGS = ['Cumplió a tiempo', 'Buen trato', 'Comunicación clara', 'Objeto en buen estado'];
export const BADGES = [
  { id: 'primero', min: 1, label: 'Primer favor' },
  { id: 'cinco', min: 5, label: 'Resolvió 5 ayudas' },
  { id: 'pilar', min: 15, label: 'Pilar del barrio' },
];
export const label = (list, id) => list.find((x) => x.id === id)?.label || id;
