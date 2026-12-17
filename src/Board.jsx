import { useEffect, useState } from 'react';
import { collection, query, where, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { db } from './firebase';
import { useAuth } from './AuthContext';
import { CATEGORIES, MODES, BARRIOS, label } from './config';
import { norm, timeAgo } from './utils';

export function PostCard({ p, onOpen }) {
  return (
    <button className={`card ${p.type}`} onClick={() => onOpen(p)}>
      {p.photoURL && <img src={p.photoURL} alt="" loading="lazy" />}
      <div className="card-body">
        <h3>{p.title}</h3>
        <p className="meta">{label(CATEGORIES, p.category)} · {label(MODES, p.mode)}</p>
        <p className="meta">{p.barrio} · {p.authorName} · {timeAgo(p.createdAt)}</p>
        {p.status === 'en_curso' && <span className="chip">En curso</span>}
      </div>
    </button>
  );
}

export default function Board({ onOpen }) {
  const { profile } = useAuth();
  const [tab, setTab] = useState('ofrezco');
  const [cat, setCat] = useState('todas');
  const [barrio, setBarrio] = useState(profile?.barrio || '');
  const [text, setText] = useState('');
  const [posts, setPosts] = useState(null);

  useEffect(() => {
    setPosts(null);
    const q = query(
      collection(db, 'posts'),
      where('type', '==', tab),
      where('status', '==', 'abierto'),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
    return onSnapshot(q, (s) => setPosts(s.docs.map((d) => ({ id: d.id, ...d.data() }))), (e) => { console.error(e); setPosts([]); });
  }, [tab]);

  const shown = (posts || []).filter(
    (p) =>
      (cat === 'todas' || p.category === cat) &&
      (!barrio || p.barrioKey.includes(norm(barrio))) &&
      (!text || norm(p.title + ' ' + p.description).includes(norm(text)))
  );

  return (
    <div className={`board ${tab}`}>
      <div className="tabs" role="tablist">
        <button role="tab" aria-selected={tab === 'ofrezco'} className="t-ofrezco" onClick={() => setTab('ofrezco')}>Ofrezco</button>
        <button role="tab" aria-selected={tab === 'necesito'} className="t-necesito" onClick={() => setTab('necesito')}>Necesito</button>
      </div>

      <div className="filters">
        <input placeholder="Buscar…" value={text} onChange={(e) => setText(e.target.value)} aria-label="Buscar" />
        <input list="barrios" placeholder="Barrio (todos)" value={barrio} onChange={(e) => setBarrio(e.target.value)} aria-label="Barrio" />
        <datalist id="barrios">{BARRIOS.map((b) => <option key={b} value={b} />)}</datalist>
      </div>
      <div className="chips">
        {[{ id: 'todas', label: 'Todas' }, ...CATEGORIES].map((c) => (
          <button key={c.id} className={cat === c.id ? 'chip on' : 'chip'} onClick={() => setCat(c.id)}>{c.label}</button>
        ))}
      </div>

      {posts === null ? <p className="muted">Cargando…</p> : shown.length === 0 ? (
        <p className="empty">No hay publicaciones con estos filtros. Probá quitar el barrio o publicá la primera.</p>
      ) : (
        <div className="grid">{shown.map((p) => <PostCard key={p.id} p={p} onOpen={onOpen} />)}</div>
      )}

      <details className="rules">
        <summary>Reglas de convivencia y seguridad</summary>
        <ul>
          <li>Coordiná entregas y encuentros en lugares públicos y con movimiento.</li>
          <li>No compartas tu dirección exacta; el contacto se desbloquea solo cuando ambas partes aceptan.</li>
          <li>No se permite: armas, medicamentos, alcohol, animales en venta, dinero ni servicios que requieran matrícula.</li>
          <li>Si algo no te cuadra, usá el botón <strong>Reportar</strong> dentro de la publicación.</li>
        </ul>
      </details>
    </div>
  );
}
