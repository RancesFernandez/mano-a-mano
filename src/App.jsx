import { useState } from 'react';
import { signOut, sendEmailVerification } from 'firebase/auth';
import { auth } from './firebase';
import { useAuth } from './AuthContext';
import { useRequests } from './useRequests';
import AuthScreen from './AuthScreen';
import Board from './Board';
import PostForm from './PostForm';
import PostDetail from './PostDetail';
import Activity from './Activity';
import Profile from './Profile';
import { Logo, IconBoard, IconPlus, IconInbox, IconUser, IconOut } from './Icons';

export default function App() {
  const { user, verified, loading, refreshVerification } = useAuth();
  const [view, setView] = useState({ name: 'board' });
  const [open, setOpen] = useState(null); // publicación abierta en el detalle
  const [note, setNote] = useState('');
  const { incoming, outgoing, error: reqError } = useRequests(user?.uid);

  if (loading) return <div className="splash"><Logo /><p>Cargando…</p></div>;
  if (!user) return <AuthScreen />;

  const go = (name, extra = {}) => { setOpen(null); setView({ name, ...extra }); window.scrollTo(0, 0); };
  const openProfile = (uid) => go('profile', { uid });

  // Avisos: solicitudes nuevas que esperan tu respuesta + favores por confirmar
  const pending = incoming.filter((r) => r.status === 'pendiente').length;
  const toConfirm = [...incoming, ...outgoing].filter((r) => r.status === 'aceptada' && !r.confirmedBy?.includes(user.uid)).length;
  const badge = pending + toConfirm;

  const Tab = ({ name, icon, children, on, count }) => (
    <button className={on ? 'on' : ''} onClick={() => go(name)} aria-current={on ? 'page' : undefined}>
      {icon}<span>{children}</span>{count > 0 && <b className="count" aria-label={`${count} pendientes`}>{count}</b>}
    </button>
  );

  return (
    <>
      <header className="top">
        <div className="top-in">
          <button className="brand" onClick={() => go('board')}><Logo /> Mano a Mano</button>
          <nav aria-label="Principal">
            <Tab name="board" icon={<IconBoard />} on={view.name === 'board'}>Tablón</Tab>
            <Tab name="new" icon={<IconPlus />} on={view.name === 'new'}>Publicar</Tab>
            <Tab name="activity" icon={<IconInbox />} on={view.name === 'activity'} count={badge}>Actividad</Tab>
            <Tab name="profile" icon={<IconUser />} on={view.name === 'profile' && !view.uid}>Perfil</Tab>
          </nav>
          <button className="out" onClick={() => signOut(auth)} aria-label="Salir"><IconOut /><span>Salir</span></button>
        </div>
      </header>

      {!verified && (
        <div className="banner" role="status">
          <span>Confirmá tu correo para publicar y pedir ayuda. Te enviamos un enlace a <strong>{user.email}</strong>.</span>
          <span>
            <button className="link" onClick={async () => { await sendEmailVerification(user); setNote('Enviado de nuevo.'); }}>Reenviar</button>{' · '}
            <button className="link" onClick={refreshVerification}>Ya lo confirmé</button> {note}
          </span>
        </div>
      )}

      {reqError && <div className="banner danger" role="alert">{reqError}</div>}

      <main className="page">
        {view.name === 'board' && <Board key={view.tab || 'ofrezco'} onOpen={setOpen} onNew={() => go('new')} initialTab={view.tab} flash={view.flash} />}
        {view.name === 'new' && <PostForm onDone={(type) => go('board', { tab: type, flash: '¡Listo! Tu publicación ya está en el tablón.' })} />}
        {view.name === 'activity' && <Activity onOpen={setOpen} incoming={incoming} outgoing={outgoing} />}
        {view.name === 'profile' && (
          <Profile uid={view.uid || user.uid} onBack={() => go('board')} onOpen={setOpen}
            incoming={incoming} onActivity={() => go('activity')} />
        )}
      </main>

      {open && <PostDetail post={open} onClose={() => setOpen(null)} onProfile={openProfile} onActivity={() => go('activity')} />}
    </>
  );
}
