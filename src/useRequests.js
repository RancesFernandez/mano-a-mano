import { useEffect, useState } from 'react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from './firebase';

const byDate = (s) =>
  s.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => (b.createdAt?.seconds || 9e9) - (a.createdAt?.seconds || 9e9));

// Una sola suscripción en vivo a las solicitudes que recibí y a las que envié.
// Antes los errores se tragaban en silencio y la pantalla quedaba vacía; ahora se exponen en `error`.
export function useRequests(uid) {
  const [incoming, setIncoming] = useState([]);
  const [outgoing, setOutgoing] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!uid) return undefined;
    const fail = (e) => {
      console.error('No se pudieron leer las solicitudes:', e);
      setError(e.code === 'permission-denied'
        ? 'No se pudieron cargar tus solicitudes (permisos). Hay que desplegar las reglas actualizadas: firebase deploy --only firestore:rules'
        : e.message || 'No se pudieron cargar tus solicitudes.');
    };
    const ok = (set) => (s) => { set(byDate(s)); setError(''); };
    const unsub = [
      onSnapshot(query(collection(db, 'requests'), where('ownerId', '==', uid)), ok(setIncoming), fail),
      onSnapshot(query(collection(db, 'requests'), where('requesterId', '==', uid)), ok(setOutgoing), fail),
    ];
    return () => unsub.forEach((f) => f());
  }, [uid]);

  return { incoming, outgoing, error };
}
