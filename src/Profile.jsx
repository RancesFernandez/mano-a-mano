import { useEffect, useState } from 'react';
import { doc, getDoc, updateDoc, collection, query, where, getDocs, getCountFromServer } from 'firebase/firestore';
import { db } from './firebase';
import { useAuth } from './AuthContext';
import { BARRIOS, BADGES } from './config';
import { errMsg, timeAgo } from './utils';

export default function Profile({ uid, onBack }) {
  const { user, setProfile } = useAuth();
  const own = uid === user.uid;
  const [p, setP] = useState(null);
  const [count, setCount] = useState(0);
  const [postCount, setPostCount] = useState(0);
  const [reviews, setReviews] = useState([]);
  const [edit, setEdit] = useState(false);
  const [form, setForm] = useState({});
  const [err, setErr] = useState('');

  useEffect(() => {
    (async () => {
      const s = await getDoc(doc(db, 'users', uid));
      if (s.exists()) { setP({ id: uid, ...s.data() }); setForm({ displayName: s.data().displayName, barrio: s.data().barrio, bio: s.data().bio }); }
      setCount((await getCountFromServer(query(collection(db, 'completions'), where('participants', 'array-contains', uid)))).data().count);
      setPostCount((await getCountFromServer(query(collection(db, 'posts'), where('authorId', '==', uid)))).data().count);
      const r = await getDocs(query(collection(db, 'reviews'), where('toId', '==', uid)));
      setReviews(r.docs.map((d) => d.data()).sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)));
    })();
  }, [uid]);

  if (!p) return <p className="muted">Cargando…</p>;

  const badges = BADGES.filter((b) => count >= b.min).map((b) => b.label);
  if (postCount >= 3) badges.push('Vecino activo');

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
      {!own && <button className="link" onClick={onBack}>← Volver</button>}
      <h2>{p.displayName}</h2>
      <p className="meta">{p.barrio || 'Barrio sin indicar'}{p.bio && ` · ${p.bio}`}</p>
      <div className="chips">
        <span className="chip on">Correo verificado</span>
        {badges.map((b) => <span key={b} className="chip on">{b}</span>)}
      </div>
      <p><strong>{count}</strong> favores completados</p>

      {own && !edit && <button className="btn" onClick={() => setEdit(true)}>Editar perfil</button>}
      {own && edit && (
        <form className="stack form" onSubmit={save}>
          <label>Nombre<input value={form.displayName} onChange={(e) => setForm({ ...form, displayName: e.target.value })} minLength={2} maxLength={40} required /></label>
          <label>Mi barrio<input list="barrios3" value={form.barrio} onChange={(e) => setForm({ ...form, barrio: e.target.value })} maxLength={40} />
            <datalist id="barrios3">{BARRIOS.map((b) => <option key={b} value={b} />)}</datalist></label>
          <label>Sobre mí<textarea rows={2} maxLength={200} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} /></label>
          {err && <p className="error">{err}</p>}
          <button className="btn primary">Guardar</button>
        </form>
      )}

      <h3>Reseñas</h3>
      {reviews.length === 0 ? <p className="empty">Todavía no tiene reseñas.</p> : (
        <ul className="list">
          {reviews.map((r, i) => (
            <li key={i} className="req">
              <div className="chips">{r.tags.map((t) => <span key={t} className="chip">{t}</span>)}</div>
              {r.text && <p className="desc">“{r.text}”</p>}
              <p className="meta">{r.fromName} · {timeAgo(r.createdAt)}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
