
import React, { createContext, useState, useEffect, useContext, useCallback, useRef } from 'react';
import { supabase } from '../lib/supabaseClient';

const AuthContext = createContext();
const PROFILE_LOAD_TIMEOUT_MS = 15000;

const withTimeout = (promise, timeoutMs) =>
  new Promise((resolve, reject) => {
    const timeoutId = setTimeout(
      () => reject(new Error('Memuat profil terlalu lama. Periksa koneksi lalu coba lagi.')),
      timeoutMs
    );

    Promise.resolve(promise).then(
      (result) => {
        clearTimeout(timeoutId);
        resolve(result);
      },
      (error) => {
        clearTimeout(timeoutId);
        reject(error);
      }
    );
  });

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [loading, setLoading] = useState(true);
  const profileRequestId = useRef(0);

  const loadProfile = useCallback(async (currentUser) => {
    const requestId = ++profileRequestId.current;

    if (!currentUser) {
      setProfile(null);
      setProfileError('');
      setProfileLoading(false);
      return;
    }

    setProfile(null);
    setProfileError('');
    setProfileLoading(true);

    try {
      const userProfile = await withTimeout((async () => {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', currentUser.id)
          .maybeSingle();

        if (error) {
          throw error;
        }

        if (data) return data;

        const { name, phone } = currentUser.user_metadata ?? {};
        if (!name) {
          throw new Error('Profil akun belum ditemukan. Silakan daftar ulang atau hubungi admin.');
        }

        const { data: newProfile, error: createError } = await supabase
          .from('profiles')
          .insert({
            id: currentUser.id,
            name,
            phone,
          })
          .select()
          .single();

        if (createError) {
          throw createError;
        }

        return newProfile;
      })(), PROFILE_LOAD_TIMEOUT_MS);

      if (requestId === profileRequestId.current) {
        setProfile(userProfile);
      }
    } catch (error) {
      console.error('Error loading profile:', error);
      if (requestId === profileRequestId.current) {
        setProfile(null);
        setProfileError(error.message || 'Gagal memuat profil.');
      }
    } finally {
      if (requestId === profileRequestId.current) {
        setProfileLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      setLoading(false);
      void loadProfile(currentUser);
    });

    return () => {
      profileRequestId.current += 1;
      authListener.subscription.unsubscribe();
    };
  }, [loadProfile]);

  const value = {
    signUp: (data) => supabase.auth.signUp(data),
    signIn: (data) => supabase.auth.signInWithPassword(data),
    signOut: () => supabase.auth.signOut(),
    updateProfile: (data) => supabase.from('profiles').update(data).eq('id', user.id),
    reloadProfile: () => loadProfile(user),
    user,
    profile,
    profileLoading,
    profileError,
    loading
  };

  return <AuthContext.Provider value={value}>{!loading && children}</AuthContext.Provider>;
};

export const useAuth = () => {
  return useContext(AuthContext);
};