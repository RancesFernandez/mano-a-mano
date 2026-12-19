import { useEffect, useState } from 'react';
import { doc, getDoc, updateDoc, collection, query, where, getDocs, getCountFromServer } from 'firebase/firestore';
import { db } from './firebase';
import { useAuth } from './AuthContext';
import { BARRIOS, BADGES } from './config';
import { errMsg, timeAgo } from './utils';
import Avatar from './Avatar';
import { RequestCard } from './Activity';
import { PostCard } from './Board';
import { IconPin } from './Icons';

export default function Profile({ uid, onBack, onOpen, incoming = [], onActivity }) {
  const { user, setProfile } = useAuth();
  const own = uid === user.uid;
  const [p, setP] = useState(null);
  const [count, setCount] = useState(0);
  const [postCount, setPostCount] = useState(0);
  const [reviews, setReviews] = useState([]);
  const [posts, setPosts] = useState([]);
  const [edit, setEdit] = useState(false);
  const [form, setForm] = useState({});
  const [err, setErr] = useState('');
  const [loadErr, setLoadErr] = useState('');

  useEffect(() => {
    let alive = true;
    setP(null); setLoadErr('');
    (async () => {
      try {
        const s = await getDoc(doc(db, 'users', uid));
        if (!alive) return;
        if (s.exists()) { setP({ id: uid, ...s.data() }); setForm({ displayName: s.data().displayName, barrio: s.data().barrio, bio: s.data().bio }); }
        else setLoadErr('Este perfil no existe.');
        const c = await getCountFromServer(query(collection(db, 'completions'), where('participants', 'array-contains', uid)));
        const n = await getCountFromServer(query(collection(db, 'posts'), where('authorId', '==', uid)));
        const r = await getDocs(query(collection(db, 'reviews'), where('toId', '==', uid)));
        const open = await getDocs(query(collection(db, 'posts'), where('authorId', '==', uid), where('status', '==', 'abierto')));
        if (!alive) return;
        setCount(c.data().count); setPostCount(n.data().count);
        setReviews(r.docs.map((d) => d.data()).sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)));
        setPosts(open.docs.map((d) => ({ id: d.id, ...d.data() })));
      } catch (e) { console.error(e); if (alive) setLoadErr(errMsg(e)); }
    })();
    return () => { alive = false; };
  }, [uid]);

  if (!p) return loadErr ? <p className="error">{loadErr}</p> : <p className="muted">Cargando…</p>;

  const badges = BADGES.filter((b) => count >= b.min).map((b) => b.label);
  if (postCount >= 3) badges.push('Vecino activo');
  const pendingIn = incoming.filter((r) => r.status === 'pendiente');

  const save = async (e) => {
    e.preventDefault(); setErr('');
    try {
      const data = { displayName: form.displayName.trim(), barrio: form.barrio.trim(), bio: form.bio.trim() };
      await updateDoc(doc(db, 'users', uid), data);
      setP({ ...p, ...data }); setProfile((x) => ({ ...x, ...data })); setEdit(false);
    } catch (e2) { setErr(errMsg(e2)); }
  };

  return (
    <div className="stack gap">
      {!own && <button className="link back" onClick={onBack}>← Volver</button>}

      <section className="profile-head">
        <Avatar name={p.displayName} size={84} />
        <div className="ph-main">
          <h1>{p.displayName}</h1>
          <p className="meta"><IconPin /> {p.barrio || 'Barrio sin indicar'}</p>
          {p.bio && <p className="bio">{p.bio}</p>}
          <div className="chips">
            <span className="chip ok">✓ Correo verificado</span>
            {badges.map((b) => <span key={b} className="chip gold">★ {b}</span>)}
          </div>
        </div>
        <div className="stats">
          <div><strong>{count}</strong><span>favores</span></div>
          <div><strong>{postCount}</strong><span>publicaciones</span></div>
          <div><strong>{reviews.length}</strong><span>reseñas</span></div>
        </div>
      </section>

      {own && !edit && <div><button className="btn" onClick={() => setEdit(true)}>Editar perfil</button></div>}
      {own && edit && (
        <form className="stack form panel" onSubmit={save}>
          <label>Nombre<input value={form.displayName} onChange={(e) => setForm({ ...form, displayName: e.target.value })} minLength={2} maxLength={40} required /></label>
          <label>Mi barrio<input list="barrios3" value={form.barrio} onChange={(e) => setForm({ ...form, barrio: e.target.value })} maxLength={40} />
            <datalist id="barrios3">{BARRIOS.map((b) => <option key={b} value={b} />)}</datalist></label>
          <label>Sobre mí<textarea rows={2} maxLength={200} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} /></label>
          {err && <p className="error">{err}</p>}
          <div className="row"><button className="btn primary">Guardar</button><button type="button" className="btn" onClick={() => setEdit(false)}>Cancelar</button></div>
        </form>
      )}

      {own && (
        <section>
          <h2>Solicitudes por responder {pendingIn.length > 0 && <b className="count">{pendingIn.length}</b>}</h2>
          {pendingIn.length ? (
            <ul className="list">{pendingIn.map((r) => <RequestCard key={r.id} r={r} role="owner" />)}</ul>
          ) : <p className="empty">No tenés solicitudes pendientes. Las nuevas aparecen acá y en <button className="link" onClick={onActivity}>Mi actividad</button>.</p>}
        </section>
      )}

      <section>
        <h2>{own ? 'Mis publicaciones activas' : 'Publicaciones activas'}</h2>
        {posts.length ? <div className="grid">{posts.map((x) => <PostCard key={x.id} p={x} onOpen={onOpen} />)}</div> : <p className="empty">No hay publicaciones abiertas.</p>}
      </section>

      <section>
        <h2>Reseñas</h2>
        {reviews.length === 0 ? <p className="empty">Todavía no tiene reseñas.</p> : (
          <ul className="list">
            {reviews.map((r, i) => (
              <li key={i} className="req">
                <div className="chips">{(r.tags || []).map((t) => <span key={t} className="chip">{t}</span>)}</div>
                {r.text && <p className="quote">“{r.text}”</p>}
                <p className="meta">{r.fromName} · {timeAgo(r.createdAt)}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
