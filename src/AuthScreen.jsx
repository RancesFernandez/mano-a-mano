import { useState } from 'react';
import {
  createUserWithEmailAndPassword, signInWithEmailAndPassword, signInWithPopup,
  sendEmailVerification, sendPasswordResetEmail, updateProfile,
} from 'firebase/auth';
import { auth, googleProvider } from './firebase';
import { Logo, IconHeart, IconShield, IconChat, IconPin } from './Icons';

const FRIENDLY = {
  'auth/invalid-credential': 'Correo o contraseña incorrectos.',
  'auth/email-already-in-use': 'Ese correo ya tiene una cuenta. Probá iniciar sesión.',
  'auth/weak-password': 'La contraseña debe tener al menos 6 caracteres.',
  'auth/invalid-email': 'El correo no es válido.',
};

export default function AuthScreen() {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);

  const run = async (fn) => {
    setBusy(true); setMsg('');
    try { await fn(); } catch (e) { setMsg(FRIENDLY[e.code] || e.message); }
    setBusy(false);
  };

  const switchMode = (m) => { setMode(m); setMsg(''); };

  const submit = (e) => {
    e.preventDefault();
    run(async () => {
      if (mode === 'login') await signInWithEmailAndPassword(auth, email, pass);
      else {
        const cred = await createUserWithEmailAndPassword(auth, email, pass);
        await updateProfile(cred.user, { displayName: name.trim() });
        await sendEmailVerification(cred.user);
      }
    });
  };

  const isLogin = mode === 'login';
  const reset = () => run(async () => { await sendPasswordResetEmail(auth, email); setMsg('Te enviamos un correo para restablecerla.'); });

  return (
    <main className="ax">
      <div className="ax-blob a" aria-hidden="true" />
      <div className="ax-blob b" aria-hidden="true" />

      <aside className="ax-post left" aria-hidden="true">
        <span className="ax-tag need">Necesito</span>
        <strong>Un taladro por una tarde</strong>
        <span className="ax-where"><IconPin /> Cordón</span>
      </aside>
      <aside className="ax-post right" aria-hidden="true">
        <span className="ax-tag offer">Ofrezco</span>
        <strong>Clases de guitarra para principiantes</strong>
        <span className="ax-where"><IconPin /> Pocitos</span>
      </aside>
      <aside className="ax-post left low" aria-hidden="true">
        <span className="ax-tag offer">Ofrezco</span>
        <strong>Paseo a tu perro los sábados</strong>
        <span className="ax-where"><IconPin /> Parque Rodó</span>
      </aside>
      <aside className="ax-post right low" aria-hidden="true">
        <span className="ax-tag need">Necesito</span>
        <strong>Ayuda con una mudanza chica</strong>
        <span className="ax-where"><IconPin /> Malvín</span>
      </aside>

      <div className="ax-col">
        <p className="ax-brand"><Logo /> Mano a Mano</p>
        <h1 className="ax-title">{isLogin ? <>Hola de nuevo,<br /><em>vecino.</em></> : <>Sumate al barrio,<br /><em>es gratis.</em></>}</h1>
        <p className="ax-sub">Favores, objetos y habilidades entre vecinos. Sin plata de por medio.</p>

        <form onSubmit={submit} className="ax-card">
          <div className="ax-seg" role="tablist" aria-label="Acceso">
            <button type="button" role="tab" aria-selected={isLogin} className={isLogin ? 'on' : ''} onClick={() => switchMode('login')}>Entrar</button>
            <button type="button" role="tab" aria-selected={!isLogin} className={!isLogin ? 'on' : ''} onClick={() => switchMode('register')}>Crear cuenta</button>
          </div>

          <button type="button" className="ax-google" disabled={busy} onClick={() => run(() => signInWithPopup(auth, googleProvider))}>
            <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.2 5.5-4.7 7.2l7.6 5.9c4.4-4.1 6.9-10.1 6.9-17.6z"/><path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.8 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg>
            Continuar con Google
          </button>
          <div className="ax-or"><span>o con tu correo</span></div>

          {!isLogin && (
            <label>Nombre que verán tus vecinos
              <input value={name} onChange={(e) => setName(e.target.value)} minLength={2} maxLength={40} placeholder="Ej: Lucía M." autoComplete="nickname" required />
            </label>
          )}
          <label>Correo
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="vos@correo.com" autoComplete="email" required />
          </label>
          <label>
            <span className="ax-label-row">Contraseña
              {isLogin && email && <button type="button" className="ax-forgot" onClick={reset}>¿La olvidaste?</button>}
            </span>
            <span className="ax-pass">
              <input type={show ? 'text' : 'password'} value={pass} onChange={(e) => setPass(e.target.value)} minLength={6} placeholder={isLogin ? 'Tu contraseña' : 'Mínimo 6 caracteres'} autoComplete={isLogin ? 'current-password' : 'new-password'} required />
              <button type="button" className="ax-eye" onClick={() => setShow(!show)} aria-label={show ? 'Ocultar contraseña' : 'Mostrar contraseña'}>{show ? 'Ocultar' : 'Ver'}</button>
            </span>
          </label>

          {msg && <p className={msg.startsWith('Te enviamos') ? 'note ok' : 'error'} role="alert">{msg}</p>}
          <button className="ax-submit" disabled={busy}>{busy ? 'Un momento…' : isLogin ? 'Entrar a mi barrio' : 'Crear mi cuenta'}</button>
          {!isLogin && <p className="ax-fine">Te vamos a enviar un correo para confirmar tu cuenta.</p>}
        </form>

        <ul className="ax-trust">
          <li><IconShield /> Solo mostramos tu barrio</li>
          <li><IconChat /> WhatsApp al aceptar</li>
          <li><IconHeart /> Ayuda entre vecinos</li>
        </ul>
      </div>
    </main>
  );
}
