import { useEffect, useState } from 'react';
import { collection, query, where, getDocs, setDoc, doc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase';
import { useAuth } from './AuthContext';
import { CATEGORIES, MODES, REPORT_REASONS, label } from './config';
import { timeAgo, errMsg } from './utils';
import Avatar from './Avatar';
import { STATUS } from './config';

export default function PostDetail({ post, onClose, onProfile, onActivity }) {
  const { user, verified, profile } = useAuth();
  const own = post.authorId === user.uid;
  const [existing, setExisting] = useState(undefined);
  const [message, setMessage] = useState('');
  const [contact, setContact] = useState('');
  const [reason, setReason] = useState('');
  const [info, setInfo] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    if (own) return;
    getDocs(query(collection(db, 'requests'), where('requesterId', '==', user.uid), where('postId', '==', post.id)))
      .then((s) => setExisting(s.empty ? null : { id: s.docs[0].id, ...s.docs[0].data() }))
      .catch((e) => { console.error(e); setExisting(null); });
  }, [post.id, own, user.uid]);

  const send = async (e) => {
    e.preventDefault(); setErr('');
    try {
      await setDoc(doc(db, 'requests', `${post.id}_${user.uid}`), {
        postId: post.id, postTitle: post.title,
        ownerId: post.authorId, ownerName: post.authorName,
        requesterId: user.uid, requesterName: (profile?.displayName || user.displayName || user.email.split('@')[0]).padEnd(2, '_').slice(0, 40),
        message: message.trim(), requesterContact: contact.trim(), ownerContact: '',
        status: 'pendiente', confirmedBy: [], createdAt: serverTimestamp(),
      });
      setExisting({ id: `${post.id}_${user.uid}`, status: 'pendiente' });
      setInfo(`Solicitud enviada. ${post.authorName} la verá en su actividad y, si acepta, se desbloquean los contactos.`);
    } catch (e2) { setErr(errMsg(e2)); }
  };

  const withdraw = async () => { await deleteDoc(doc(db, 'requests', existing.id)); setExisting(null); };

  const report = async () => {
    setErr('');
    try {
      await setDoc(doc(db, 'reports', `${post.id}_${user.uid}`), {
        postId: post.id, reporterId: user.uid, reason, details: '', createdAt: serverTimestamp(),
      });
      setInfo('Gracias. Revisaremos la publicación.'); setReason('');
    } catch (e2) { setErr(errMsg(e2)); }
  };

  const verb = post.type === 'ofrezco' ? 'Pedir esto' : 'Ofrecer mi ayuda';

  return (
    <div className="overlay" onClick={onClose}>
      <article className={`modal ${post.type}`} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={post.title}>
        <button className="close" onClick={onClose} aria-label="Cerrar">×</button>
        {post.photoURL && <img className="hero" src={post.photoURL} alt="" />}
        <p className="kicker">{post.type === 'ofrezco' ? 'Ofrece' : 'Necesita'}</p>
        <h2>{post.title}</h2>
        <p className="meta">{label(CATEGORIES, post.category)} · {label(MODES, post.mode)} · {post.barrio} · {timeAgo(post.createdAt)}</p>
        {post.description && <p className="desc">{post.description}</p>}
        <button className="by" onClick={() => onProfile(post.authorId)}><Avatar name={post.authorName} size={34} /><span>Por <strong>{post.authorName}</strong><small>Ver perfil</small></span></button>

        {own ? (
          <p className="muted">Es tu publicación. Gestioná las solicitudes desde “Mi actividad”.</p>
        ) : existing === undefined ? null : existing ? (
          <div className="note">
            Tu solicitud está <strong>{STATUS[existing.status] || existing.status}</strong>. Seguila desde <button className="link" onClick={onActivity}>Mi actividad</button>.
            {existing.status === 'pendiente' && <button className="link" onClick={withdraw}> Retirar</button>}
          </div>
        ) : !verified ? (
          <p className="error">Confirmá tu correo para enviar solicitudes.</p>
        ) : (
          <form onSubmit={send} className="stack">
            <label>Mensaje (opcional)
              <textarea rows={2} maxLength={300} value={message} onChange={(e) => setMessage(e.target.value)} />
            </label>
            <label>Tu contacto (WhatsApp o correo)
              <input value={contact} onChange={(e) => setContact(e.target.value)} minLength={3} maxLength={120} required />
              <small>Solo se muestra si {post.authorName} acepta tu solicitud.</small>
            </label>
            <button className="btn primary">{verb}</button>
          </form>
        )}

        <p className="safety">Coordiná la entrega en un lugar público y no compartas tu dirección exacta.</p>
        {err && <p className="error" role="alert">{err}</p>}
        {info && <p className="note">{info}</p>}

        {!own && (
          <div className="report">
            <select value={reason} onChange={(e) => setReason(e.target.value)} aria-label="Motivo del reporte">
              <option value="">Reportar esta publicación…</option>
              {REPORT_REASONS.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
            </select>
            {reason && <button className="btn" onClick={report}>Enviar reporte</button>}
          </div>
        )}
      </article>
    </div>
  );
}
