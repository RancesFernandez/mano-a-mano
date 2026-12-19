const COLORS = ['#0f9d84', '#e8791d', '#3b6fd4', '#a24bc4', '#d6455d', '#2f8f4e', '#c28a00'];

export default function Avatar({ name = '?', size = 36 }) {
  const clean = (name || '?').trim();
  const initials = clean.split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';
  const hue = [...clean].reduce((a, c) => a + c.charCodeAt(0), 0) % COLORS.length;
  return (
    <span className="avatar" style={{ width: size, height: size, background: COLORS[hue], fontSize: size * 0.4 }} aria-hidden="true">
      {initials}
    </span>
  );
}
