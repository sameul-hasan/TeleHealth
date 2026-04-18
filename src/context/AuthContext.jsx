import React, {createContext, useContext, useEffect, useMemo, useState} from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {doc, getDoc, setDoc} from 'firebase/firestore';
import {auth, db} from '../firebase';

const DEFAULT_ROLE = 'patient';
const ALLOWED_ROLES = ['patient', 'doctor', 'admin'];

const isValidRole = (role) => ALLOWED_ROLES.includes(role);

const AuthContext = createContext({
  currentUser: null,
  userRole: null,
  loading: true,
  login: async () => DEFAULT_ROLE,
  signup: async () => DEFAULT_ROLE,
  logout: async () => {},
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({children}) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [loading, setLoading] = useState(true);

  const ensureUserProfile = async (user) => {
    const userRef = doc(db, 'users', user.uid);
    const snapshot = await getDoc(userRef);

    if (snapshot.exists()) {
      const data = snapshot.data();
      const resolvedRole = isValidRole(data?.role) ? data.role : DEFAULT_ROLE;

      if (!isValidRole(data?.role)) {
        await setDoc(
          userRef,
          {
            role: resolvedRole,
          },
          {merge: true},
        );
      }

      return resolvedRole;
    }

    const fallbackName = user.displayName || user.email?.split('@')[0] || 'User';
    const fallbackProfile = {
      email: user.email || '',
      name: fallbackName,
      photoURL: user.photoURL || '',
      role: DEFAULT_ROLE,
      createdAt: new Date().toISOString(),
    };

    await setDoc(userRef, fallbackProfile);
    return DEFAULT_ROLE;
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);

      if (!user) {
        setUserRole(null);
        setLoading(false);
        return;
      }

      try {
        const role = await ensureUserProfile(user);
        setUserRole(role);
      } catch (error) {
        console.error('Error resolving user profile:', error);
        setUserRole(DEFAULT_ROLE);
      } finally {
        setLoading(false);
      }
    });

    return unsubscribe;
  }, []);

  const login = async (email, password) => {
    const normalizedEmail = email.trim().toLowerCase();
    const result = await signInWithEmailAndPassword(auth, normalizedEmail, password);
    const role = await ensureUserProfile(result.user);
    setUserRole(role);
    return role;
  };

  const signup = async ({name, email, password}) => {
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedRole = DEFAULT_ROLE;
    const result = await createUserWithEmailAndPassword(auth, normalizedEmail, password);

    const safeName = name.trim() || normalizedEmail.split('@')[0] || 'User';
    await updateProfile(result.user, {displayName: safeName});

    await setDoc(doc(db, 'users', result.user.uid), {
      email: normalizedEmail,
      name: safeName,
      photoURL: '',
      role: normalizedRole,
      createdAt: new Date().toISOString(),
    });

    setUserRole(normalizedRole);
    return normalizedRole;
  };

  const logout = async () => {
    await signOut(auth);
  };

  const value = useMemo(
    () => ({
      currentUser,
      userRole,
      loading,
      login,
      signup,
      logout,
    }),
    [currentUser, userRole, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
