import { useEffect, useState } from 'react';
import { collection, query, where, limit, onSnapshot } from 'firebase/firestore';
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

export default function Board({ onOpen, onNew, initialTab = 'ofrezco', flash = '' }) {
  const { profile } = useAuth();
  const [tab, setTab] = useState(initialTab);
  const [cat, setCat] = useState('todas');
  // Por defecto se ven TODOS los barrios (antes arrancaba filtrado por el barrio del perfil y ocultaba el resto)
  const [barrio, setBarrio] = useState('');
  const [text, setText] = useState('');
  const [posts, setPosts] = useState(null);
  const [loadErr, setLoadErr] = useState('');

  useEffect(() => {
    setPosts(null); setLoadErr('');
    // Sin orderBy: con dos filtros de igualdad Firestore no necesita índice compuesto.
    // Antes la consulta con orderBy exigía un índice desplegado; si faltaba, fallaba en silencio
    // y el tablón quedaba vacío aunque hubiera publicaciones. El orden se aplica acá en el cliente.
    const q = query(
      collection(db, 'posts'),
      where('type', '==', tab),
      where('status', '==', 'abierto'),
      limit(300)
    );
    return onSnapshot(
      q,
      (s) => {
        const list = s.docs.map((d) => ({ id: d.id, ...d.data() }));
        // createdAt es null un instante en la publicación recién creada (timestamp pendiente del servidor): va primera
        list.sort((a, b) => (b.createdAt?.seconds ?? 9e12) - (a.createdAt?.seconds ?? 9e12));
        setPosts(list);
      },
      (e) => {
        console.error('No se pudieron cargar las publicaciones:', e);
        setLoadErr(e.code === 'permission-denied'
          ? 'No se pudieron cargar las publicaciones (permisos). Desplegá las reglas: firebase deploy --only firestore:rules'
          : e.message || 'No se pudieron cargar las publicaciones.');
        setPosts([]);
      },
    );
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

      {flash && <p className="note ok" role="status">{flash}</p>}
      {loadErr && <p className="error" role="alert">{loadErr}</p>}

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
        {profile?.barrio && (
          <button className={barrio === profile.barrio ? 'chip on' : 'chip'} onClick={() => setBarrio(barrio === profile.barrio ? '' : profile.barrio)}>
            Mi barrio: {profile.barrio}
          </button>
        )}
        {[{ id: 'todas', label: 'Todas' }, ...CATEGORIES].map((c) => (
          <button key={c.id} className={cat === c.id ? 'chip on' : 'chip'} onClick={() => setCat(c.id)}>{c.label}</button>
        ))}
      </div>

      {posts === null ? <div className="grid">{[0, 1, 2].map((i) => <div key={i} className="card skeleton" />)}</div> : shown.length === 0 ? (
        <div className="empty-state">
          <p><strong>No hay publicaciones con estos filtros.</strong></p>
          <p className="muted">{(barrio || text || cat !== 'todas') ? 'Probá quitar los filtros o publicá la primera.' : 'Todavía no hay nada en esta pestaña. Publicá la primera.'}</p>
          {(barrio || text || cat !== 'todas') && <button className="btn" onClick={() => { setBarrio(''); setText(''); setCat('todas'); }}>Quitar filtros</button>}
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
