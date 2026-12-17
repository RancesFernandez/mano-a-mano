import React from 'react';
import { createRoot } from 'react-dom/client';
import { missingConfig } from './firebase';
import { AuthProvider } from './AuthContext';
import App from './App';
import './styles.css';

class Boundary extends React.Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <main className="auth">
        <h1 className="brand big">Ups, algo falló</h1>
        <p className="error">{String(this.state.error.message || this.state.error)}</p>
        <p className="muted">Abrí la consola del navegador (F12) para ver más detalles.</p>
      </main>
    );
  }
}

function Setup() {
  return (
    <main className="auth">
      <h1 className="brand big">Falta configurar Firebase</h1>
      <p>Creá un archivo <code>.env</code> en la raíz del proyecto (copiá <code>.env.example</code>) y completá estas variables:</p>
      <ul>{missingConfig.map((k) => <li key={k}><code>{k}</code></li>)}</ul>
      <p className="muted">Los valores están en Firebase Console → Configuración del proyecto → Tus apps → Web. Después reiniciá <code>npm run dev</code>.</p>
    </main>
  );
}

createRoot(document.getElementById('root')).render(
  <Boundary>
    {missingConfig.length ? <Setup /> : <AuthProvider><App /></AuthProvider>}
  </Boundary>
);
