export const norm = (s) =>
  (s || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export function timeAgo(ts) {
  const d = ts?.toDate ? ts.toDate() : new Date();
  const m = Math.floor((Date.now() - d.getTime()) / 60000);
  if (m < 1) return 'ahora';
  if (m < 60) return `hace ${m} min`;
  const h = Math.floor(m / 60);
  if (h < 24) return `hace ${h} h`;
  const days = Math.floor(h / 24);
  return days === 1 ? 'ayer' : `hace ${days} días`;
}

export function contactHref(c = '') {
  if (c.includes('@')) return `mailto:${c}`;
  const digits = c.replace(/\D/g, '');
  return digits.length >= 8 ? `https://wa.me/${digits}` : null;
}

export async function resizeImage(file, max = 900) {
  const bmp = await createImageBitmap(file);
  const s = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * s);
  c.height = Math.round(bmp.height * s);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((res) => c.toBlob(res, 'image/jpeg', 0.8));
}

export const errMsg = (e) =>
  e?.code === 'permission-denied'
    ? 'Sin permiso. Verificá que tu correo esté confirmado y probá de nuevo.'
    : e?.message || 'Algo salió mal. Probá de nuevo.';
