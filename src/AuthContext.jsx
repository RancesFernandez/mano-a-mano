import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from './firebase';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [verified, setVerified] = useState(false);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(
    () =>
      onAuthStateChanged(auth, async (u) => {
        setUser(u);
        setVerified(!!u?.emailVerified);
        try {
          if (u) {
            const ref = doc(db, 'users', u.uid);
            const snap = await getDoc(ref);
            if (snap.exists()) setProfile({ id: u.uid, ...snap.data() });
            else {
              const p = {
                displayName: (u.displayName || u.email.split('@')[0]).slice(0, 40).padEnd(2, '_'),
                barrio: '',
                bio: '',
                createdAt: serverTimestamp(),
              };
              await setDoc(ref, p);
              setProfile({ id: u.uid, ...p });
            }
          } else setProfile(null);
        } catch (e) {
          console.error('No se pudo cargar el perfil (¿reglas desplegadas?)', e);
        }
        setLoading(false);
      }),
    []
  );

  // Tras confirmar el correo hay que renovar el token para que las reglas lo vean como verificado
  const refreshVerification = useCallback(async () => {
    await auth.currentUser.reload();
    await auth.currentUser.getIdToken(true);
    setVerified(auth.currentUser.emailVerified);
  }, []);

  return (
    <Ctx.Provider value={{ user, verified, profile, setProfile, loading, refreshVerification }}>
      {children}
    </Ctx.Provider>
  );
}
