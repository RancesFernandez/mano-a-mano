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
// Barrios de Montevideo (sugerencias para el campo "barrio"; el campo admite texto libre).
export const BARRIOS = [
  'Abayubá', 'Aguada', 'Aires Puros', 'Arroyo Seco', 'Atahualpa', 'Bañados de Carrasco', 'Barrio Sur',
  'Belvedere', 'Bella Italia', 'Bella Vista', 'Bolívar', 'Brazo Oriental', 'Buceo', 'Capurro',
  'Carrasco', 'Carrasco Norte', 'Casabó', 'Casavalle', 'Castro', 'Centro', 'Cerrito', 'Cerro',
  'Cerro Norte', 'Ciudad Vieja', 'Colón', 'Conciliación', 'Cordón', 'Flor de Maroñas', 'Ituzaingó',
  'Jacinto Vera', 'Jardines del Hipódromo', 'La Blanqueada', 'La Comercial', 'La Figurita',
  'La Paloma', 'La Teja', 'Larrañaga', 'Las Acacias', 'Las Canteras', 'Lavalleja', 'Lezica',
  'Malvín', 'Malvín Norte', 'Manga', 'Maroñas', 'Melilla', 'Mercado Modelo', 'Nuevo París',
  'Nueva Savona', 'Pajas Blancas', 'Palermo', 'Parque Batlle', 'Parque Guaraní', 'Parque Rodó',
  'Paso de la Arena', 'Paso de las Duranas', 'Peñarol', 'Pérez Castellanos', 'Piedras Blancas',
  'Pocitos', 'Prado', 'Punta Carretas', 'Punta de Rieles', 'Punta Gorda', 'Reducto', 'Retiro',
  'Sayago', 'Tomkinson', 'Toledo Chico', 'Tres Cruces', 'Tres Ombúes', 'Unión', 'Victoria',
  'Villa Dolores', 'Villa Española', 'Villa García', 'Villa Muñoz',
];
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
export const STATUS = {
  pendiente: 'Pendiente', aceptada: 'Aceptada', rechazada: 'Rechazada', completada: 'Completada',
  abierto: 'Abierto', en_curso: 'En curso', resuelto: 'Resuelto', cerrado: 'Cerrado',
};
