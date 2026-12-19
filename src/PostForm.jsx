import { useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from './firebase';
import { useAuth } from './AuthContext';
import { CATEGORIES, MODES, BARRIOS } from './config';
import { norm, resizeImage, errMsg } from './utils';

export default function PostForm({ onDone }) {
  const { user, verified, profile } = useAuth();
  const [f, setF] = useState({ type: 'ofrezco', title: '', description: '', category: 'objetos', mode: 'prestamo', barrio: profile?.barrio || '' });
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErr('');
    try {
      let photoURL = '';
      if (file) {
        const blob = await resizeImage(file);
        const r = ref(storage, `posts/${user.uid}/${Date.now()}.jpg`);
        await uploadBytes(r, blob, { contentType: 'image/jpeg' });
        photoURL = await getDownloadURL(r);
      }
      await addDoc(collection(db, 'posts'), {
        ...f,
        title: f.title.trim(),
        description: f.description.trim(),
        barrio: f.barrio.trim(),
        barrioKey: norm(f.barrio),
        photoURL,
        authorId: user.uid,
        authorName: (profile?.displayName || user.displayName || user.email.split('@')[0]).padEnd(2, '_').slice(0, 40),
        status: 'abierto',
        createdAt: serverTimestamp(),
      });
      onDone(f.type);
    } catch (e2) { setErr(errMsg(e2)); }
    setBusy(false);
  };

  if (!verified) return <p className="empty">Confirmá tu correo para poder publicar.</p>;

  return (
    <form onSubmit={submit} className="stack form panel">
      <div className="page-title"><h1>Nueva publicación</h1><p className="muted">Contá qué ofrecés o qué necesitás. Nunca pongas tu dirección exacta.</p></div>
      <div className="seg">
        {['ofrezco', 'necesito'].map((t) => (
          <button type="button" key={t} className={f.type === t ? `on s-${t}` : ''} onClick={() => setF({ ...f, type: t })}>
            {t === 'ofrezco' ? 'Ofrezco' : 'Necesito'}
          </button>
        ))}
      </div>
      <label>Título corto
        <input value={f.title} onChange={set('title')} minLength={3} maxLength={80} required placeholder={f.type === 'ofrezco' ? 'Presto taladro y mechas' : 'Busco ayuda para mover un mueble'} />
      </label>
      <label>Descripción
        <textarea value={f.description} onChange={set('description')} maxLength={600} rows={4} placeholder="Qué, cuándo y cualquier condición. Sin direcciones exactas." />
      </label>
      <div className="row">
        <label>Categoría
          <select value={f.category} onChange={set('category')}>{CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</select>
        </label>
        <label>Tipo de intercambio
          <select value={f.mode} onChange={set('mode')}>{MODES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</select>
        </label>
      </div>
      <label>Barrio (nunca tu dirección)
        <input list="barrios2" value={f.barrio} onChange={set('barrio')} minLength={2} maxLength={40} required />
        <datalist id="barrios2">{BARRIOS.map((b) => <option key={b} value={b} />)}</datalist>
      </label>
      <label>Foto (opcional)
        <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0] || null)} />
      </label>
      {err && <p className="error" role="alert">{err}</p>}
      <button className="btn primary" disabled={busy}>{busy ? 'Publicando…' : 'Publicar'}</button>
    </form>
  );
}
