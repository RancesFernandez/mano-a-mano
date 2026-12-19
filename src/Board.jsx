import { useEffect, useState } from 'react';
import { collection, query, where, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { db } from './firebase';
import { useAuth } from './AuthContext';
import { CATEGORIES, MODES, BARRIOS, label } from './config';
import { norm, timeAgo } from './utils';
import Avatar from './Avatar';
import { IconPin, IconSearch } from './Icons';

export function PostCard({ p, onOpen }) {
  return (
    <button className={`card ${p.type}`} onClick={() => onOpen(p)}>
      {p.photoURL && <img src={p.photoURL} alt="" loading="lazy" />}
      <div className="card-body">
        <div className="card-top">
          <span className="tag">{p.type === 'ofrezco' ? 'Ofrezco' : 'Necesito'}</span>
          <span className="meta">{label(MODES, p.mode)}</span>
        </div>
        <h3>{p.title}</h3>
        {p.description && <p className="clamp">{p.description}</p>}
        <p className="meta"><span className="cat">{label(CATEGORIES, p.category)}</span></p>
        <div className="card-foot">
          <Avatar name={p.authorName} size={26} />
          <span className="who">{p.authorName}</span>
          <span className="where"><IconPin />{p.barrio}</span>
          <span className="when">{timeAgo(p.createdAt)}</span>
        </div>
      </div>
    </button>
  );
}

export default function Board({ onOpen, onNew }) {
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
      (!barrio || (p.barrioKey || '').includes(norm(barrio))) &&
      (!text || norm(p.title + ' ' + p.description).includes(norm(text)))
  );

  return (
    <div className={`board ${tab}`}>
      <section className="hero">
        <div>
          <p className="eyebrow">Favores entre vecinos</p>
          <h1>Pedí una mano.<br />Ofrecé la tuya.</h1>
          <p className="hero-sub">Herramientas, ayuda puntual, clases y más, a pocas cuadras de tu casa. Sin plata de por medio.</p>
        </div>
        <button className="btn cta" onClick={onNew}>+ Publicar algo</button>
      </section>

      <div className="tabs" role="tablist">
        <button role="tab" aria-selected={tab === 'ofrezco'} className="t-ofrezco" onClick={() => setTab('ofrezco')}>Ofrezco</button>
        <button role="tab" aria-selected={tab === 'necesito'} className="t-necesito" onClick={() => setTab('necesito')}>Necesito</button>
      </div>

      <div className="filters">
        <label className="search"><IconSearch /><input placeholder="Buscar…" value={text} onChange={(e) => setText(e.target.value)} aria-label="Buscar" /></label>
        <label className="search"><IconPin /><input list="barrios" placeholder="Barrio (todos)" value={barrio} onChange={(e) => setBarrio(e.target.value)} aria-label="Barrio" /></label>
        <datalist id="barrios">{BARRIOS.map((b) => <option key={b} value={b} />)}</datalist>
      </div>
      <div className="chips scroll">
        {[{ id: 'todas', label: 'Todas' }, ...CATEGORIES].map((c) => (
          <button key={c.id} className={cat === c.id ? 'chip on' : 'chip'} onClick={() => setCat(c.id)}>{c.label}</button>
        ))}
      </div>

      {posts === null ? <div className="grid">{[0, 1, 2].map((i) => <div key={i} className="card skeleton" />)}</div> : shown.length === 0 ? (
        <div className="empty-state">
          <p><strong>No hay publicaciones con estos filtros.</strong></p>
          <p className="muted">Probá quitar el barrio o publicá la primera.</p>
          <button className="btn primary" onClick={onNew}>Publicar ahora</button>
        </div>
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
