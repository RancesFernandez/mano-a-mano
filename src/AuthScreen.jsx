import { useState } from 'react';
import {
  createUserWithEmailAndPassword, signInWithEmailAndPassword, signInWithPopup,
  sendEmailVerification, sendPasswordResetEmail, updateProfile,
} from 'firebase/auth';
import { auth, googleProvider } from './firebase';
import { Logo, IconHeart, IconShield, IconChat } from './Icons';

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

  const run = async (fn) => {
    setBusy(true); setMsg('');
    try { await fn(); } catch (e) { setMsg(FRIENDLY[e.code] || e.message); }
    setBusy(false);
  };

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

  return (
    <main className="landing">
      <section className="landing-hero">
        <p className="brand big"><Logo /> Mano a Mano</p>
        <h1>Tu barrio,<br />a una mano de distancia.</h1>
        <p className="lead">Pedí una mano, ofrecé la tuya. Favores, objetos y habilidades entre vecinos, sin plata de por medio.</p>
        <ul className="points">
          <li><IconHeart /><span><strong>Ayudá y recibí ayuda</strong> con herramientas, clases, traslados y más.</span></li>
          <li><IconShield /><span><strong>Seguro por diseño:</strong> solo mostramos tu barrio, nunca tu dirección.</span></li>
          <li><IconChat /><span><strong>Contacto al aceptar:</strong> el WhatsApp se comparte recién cuando ambos están de acuerdo.</span></li>
        </ul>
      </section>

      <section className="landing-form">
        <form onSubmit={submit} className="stack panel">
          <h2>{mode === 'login' ? 'Bienvenido de nuevo' : 'Creá tu cuenta'}</h2>
          {mode === 'register' && (
            <label>Nombre que verán tus vecinos
              <input value={name} onChange={(e) => setName(e.target.value)} minLength={2} maxLength={40} required />
            </label>
          )}
          <label>Correo
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <label>Contraseña
            <input type="password" value={pass} onChange={(e) => setPass(e.target.value)} minLength={6} required />
          </label>
          {msg && <p className={msg.startsWith('Te enviamos') ? 'note ok' : 'error'} role="alert">{msg}</p>}
          <button className="btn primary lg" disabled={busy}>{mode === 'login' ? 'Entrar' : 'Crear cuenta'}</button>
          <div className="or"><span>o</span></div>
          <button type="button" className="btn lg" disabled={busy} onClick={() => run(() => signInWithPopup(auth, googleProvider))}>
            Seguir con Google
          </button>
          <p className="muted center">
            <button type="button" className="link" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
              {mode === 'login' ? 'Crear una cuenta' : 'Ya tengo cuenta'}
            </button>
            {mode === 'login' && email && (
              <> · <button type="button" className="link" onClick={() => run(async () => { await sendPasswordResetEmail(auth, email); setMsg('Te enviamos un correo para restablecerla.'); })}>Olvidé mi contraseña</button></>
            )}
          </p>
        </form>
      </section>
    </main>
  );
}
