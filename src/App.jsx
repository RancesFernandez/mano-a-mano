import { useState } from 'react';
import { signOut, sendEmailVerification } from 'firebase/auth';
import { auth } from './firebase';
import { useAuth } from './AuthContext';
import AuthScreen from './AuthScreen';
import Board from './Board';
import PostForm from './PostForm';
import PostDetail from './PostDetail';
import Activity from './Activity';
import Profile from './Profile';

export default function App() {
  const { user, verified, loading, refreshVerification } = useAuth();
  const [view, setView] = useState({ name: 'board' });
  const [open, setOpen] = useState(null); // publicación abierta en el detalle
  const [note, setNote] = useState('');

  if (loading) return <p className="splash">Cargando…</p>;
  if (!user) return <AuthScreen />;

  const go = (name, extra = {}) => { setOpen(null); setView({ name, ...extra }); window.scrollTo(0, 0); };
  const openProfile = (uid) => go('profile', { uid });

  return (
    <>
      <header className="top">
        <button className="brand" onClick={() => go('board')}>Mano a Mano</button>
        <nav>
          <button className={view.name === 'board' ? 'on' : ''} onClick={() => go('board')}>Tablón</button>
          <button className={view.name === 'new' ? 'on' : ''} onClick={() => go('new')}>Publicar</button>
          <button className={view.name === 'activity' ? 'on' : ''} onClick={() => go('activity')}>Mi actividad</button>
          <button className={view.name === 'profile' && !view.uid ? 'on' : ''} onClick={() => go('profile')}>Perfil</button>
          <button onClick={() => signOut(auth)}>Salir</button>
        </nav>
      </header>

      {!verified && (
        <div className="banner" role="status">
          Confirmá tu correo para publicar y pedir ayuda. Te enviamos un enlace a {user.email}.
          <span>
            <button className="link" onClick={async () => { await sendEmailVerification(user); setNote('Enviado de nuevo.'); }}>Reenviar</button>{' · '}
            <button className="link" onClick={refreshVerification}>Ya lo confirmé</button> {note}
          </span>
        </div>
      )}

      <main className="page">
        {view.name === 'board' && <Board onOpen={setOpen} />}
        {view.name === 'new' && <PostForm onDone={() => go('board')} />}
        {view.name === 'activity' && <Activity onOpen={setOpen} />}
        {view.name === 'profile' && <Profile uid={view.uid || user.uid} onBack={() => go('board')} />}
      </main>

      {open && <PostDetail post={open} onClose={() => setOpen(null)} onProfile={openProfile} />}
    </>
  );
}
