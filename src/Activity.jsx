import { useEffect, useState } from 'react';
import {
  collection, query, where, onSnapshot, doc, getDoc, setDoc, deleteDoc, updateDoc, writeBatch, serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import { useAuth } from './AuthContext';
import { REVIEW_TAGS, STATUS } from './config';
import { contactHref, errMsg, timeAgo } from './utils';
import Avatar from './Avatar';

function Contact({ value }) {
  const href = contactHref(value);
  return href ? <a href={href} target="_blank" rel="noreferrer">{value}</a> : <strong>{value}</strong>;
}

function ReviewBox({ r, toId }) {
  const { user, profile } = useAuth();
  const id = `${r.id}_${user.uid}`;
  const [done, setDone] = useState(null);
  const [tags, setTags] = useState([]);
  const [text, setText] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => { getDoc(doc(db, 'reviews', id)).then((s) => setDone(s.exists())).catch(() => setDone(false)); }, [id]);
  if (done === null) return null;
  if (done) return <p className="note ok">Ya dejaste tu reseña. ¡Gracias!</p>;

  const save = async () => {
    try {
      await setDoc(doc(db, 'reviews', id), {
        requestId: r.id, fromId: user.uid, fromName: profile.displayName, toId, tags, text: text.trim(), createdAt: serverTimestamp(),
      });
      setDone(true);
    } catch (e) { setErr(errMsg(e)); }
  };

  return (
    <div className="stack review">
      <strong>¿Cómo fue?</strong>
      <div className="chips">
        {REVIEW_TAGS.map((t) => (
          <button key={t} type="button" className={tags.includes(t) ? 'chip on' : 'chip'}
            onClick={() => setTags(tags.includes(t) ? tags.filter((x) => x !== t) : [...tags, t])}>{t}</button>
        ))}
      </div>
      <input maxLength={140} placeholder="Comentario corto (opcional)" value={text} onChange={(e) => setText(e.target.value)} />
      {err && <p className="error">{err}</p>}
      <button className="btn" onClick={save}>Dejar reseña</button>
    </div>
  );
}

export function RequestCard({ r, role }) {
  const { user } = useAuth();
  const [contact, setContact] = useState('');
  const [err, setErr] = useState('');
  const owner = role === 'owner';
  const other = owner ? { name: r.requesterName, contact: r.requesterContact, id: r.requesterId } : { name: r.ownerName, contact: r.ownerContact, id: r.ownerId };
  const iConfirmed = r.confirmedBy?.includes(user.uid);
  const run = async (fn) => { setErr(''); try { await fn(); } catch (e) { setErr(errMsg(e)); } };

  const accept = () => run(async () => {
    const b = writeBatch(db);
    b.update(doc(db, 'requests', r.id), { status: 'aceptada', ownerContact: contact.trim() });
    b.update(doc(db, 'posts', r.postId), { status: 'en_curso' });
    await b.commit();
  });
  const reject = () => run(() => updateDoc(doc(db, 'requests', r.id), { status: 'rechazada' }));
  const confirm = () => run(async () => {
    const confirmedBy = [...r.confirmedBy, user.uid];
    const done = confirmedBy.length === 2;
    const b = writeBatch(db);
    b.update(doc(db, 'requests', r.id), { confirmedBy, status: done ? 'completada' : 'aceptada' });
    if (done) {
      b.update(doc(db, 'posts', r.postId), { status: 'resuelto', resolvedRequestId: r.id });
      b.set(doc(db, 'completions', r.id), { participants: [r.ownerId, r.requesterId], postId: r.postId, postTitle: r.postTitle, createdAt: serverTimestamp() });
    }
    await b.commit();
  });

  return (
    <li className={`req ${r.status === 'pendiente' && owner ? 'attention' : ''}`}>
      <div className="req-head">
        <Avatar name={other.name} size={40} />
        <div className="req-main">
          <strong>{r.postTitle}</strong>
          <p className="meta">{owner ? `Solicita ${r.requesterName}` : `Publicó ${r.ownerName}`} · {timeAgo(r.createdAt)}</p>
        </div>
        <span className={`st st-${r.status}`}>{STATUS[r.status] || r.status}</span>
      </div>
      {r.message && owner && <p className="quote">“{r.message}”</p>}

      {r.status === 'pendiente' && owner && (
        <div className="stack">
          <input placeholder="Tu contacto para compartir (WhatsApp o correo)" value={contact} onChange={(e) => setContact(e.target.value)} />
          <div className="row">
            <button className="btn primary" disabled={contact.trim().length < 3} onClick={accept}>Aceptar y compartir contacto</button>
            <button className="btn" onClick={reject}>Rechazar</button>
          </div>
        </div>
      )}

      {(r.status === 'aceptada' || r.status === 'completada') && (
        <div className="stack">
          <p className="contact">Contacto de {other.name}: <Contact value={other.contact} /></p>
          {r.status === 'aceptada' && (
            iConfirmed
              ? <p className="muted">Esperando la confirmación de {other.name}.</p>
              : <button className="btn primary" onClick={confirm}>Confirmar que se completó</button>
          )}
          {r.status === 'completada' && <ReviewBox r={r} toId={other.id} />}
        </div>
      )}

      {r.status === 'pendiente' && !owner && (
        <button className="link" onClick={() => run(() => deleteDoc(doc(db, 'requests', r.id)))}>Retirar solicitud</button>
      )}
      {err && <p className="error">{err}</p>}
    </li>
  );
}

export default function Activity({ onOpen, incoming, outgoing }) {
  const { user } = useAuth();
  const [mine, setMine] = useState([]);
  const [postErr, setPostErr] = useState('');

  useEffect(() => onSnapshot(
    query(collection(db, 'posts'), where('authorId', '==', user.uid)),
    (s) => setMine(s.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => (b.createdAt?.seconds || 9e9) - (a.createdAt?.seconds || 9e9))),
    (e) => { console.error(e); setPostErr(errMsg(e)); },
  ), [user.uid]);

  const closePost = (p) => updateDoc(doc(db, 'posts', p.id), { status: 'cerrado' });
  const removePost = (p) => { if (window.confirm('¿Borrar esta publicación?')) deleteDoc(doc(db, 'posts', p.id)); };
  const pending = incoming.filter((r) => r.status === 'pendiente').length;

  return (
    <div className="stack gap">
      <div className="page-title"><h1>Mi actividad</h1><p className="muted">Todo lo que pasa con tus publicaciones y solicitudes, en un solo lugar.</p></div>
      <section>
        <h2>Solicitudes que recibí {pending > 0 && <b className="count">{pending}</b>}</h2>
        {incoming.length ? <ul className="list">{incoming.map((r) => <RequestCard key={r.id} r={r} role="owner" />)}</ul> : <p className="empty">Todavía nadie respondió a tus publicaciones.</p>}
      </section>
      <section>
        <h2>Mis solicitudes</h2>
        {outgoing.length ? <ul className="list">{outgoing.map((r) => <RequestCard key={r.id} r={r} role="requester" />)}</ul> : <p className="empty">Cuando pidas u ofrezcas ayuda en una publicación, la seguís desde acá.</p>}
      </section>
      <section>
        <h2>Mis publicaciones</h2>
        {postErr && <p className="error">{postErr}</p>}
        {mine.length ? (
          <ul className="list">
            {mine.map((p) => (
              <li key={p.id} className="req row-between">
                <div>
                  <button className="link strong" onClick={() => onOpen(p)}>{p.title}</button>
                  <p className="meta">{p.type === 'ofrezco' ? 'Ofrezco' : 'Necesito'} · <span className={`st st-${p.status}`}>{STATUS[p.status] || p.status}</span></p>
                </div>
                <div className="row">
                  {(p.status === 'abierto' || p.status === 'en_curso') && <button className="btn sm" onClick={() => closePost(p)}>Cerrar</button>}
                  <button className="btn sm ghost-danger" onClick={() => removePost(p)}>Borrar</button>
                </div>
              </li>
            ))}
          </ul>
        ) : <p className="empty">Aún no publicaste nada. Tardás menos de un minuto.</p>}
      </section>
    </div>
  );
}
