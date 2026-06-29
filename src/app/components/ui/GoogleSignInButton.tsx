import React, { useEffect, useRef } from 'react';
import { googleLogin, googleRegister } from '../../../services/authService';

declare global {
  interface Window {
    google: any;
  }
}

interface GoogleSignInButtonProps {
  mode?: 'login' | 'register';
}

export default function GoogleSignInButton({
  mode = 'login'
}: GoogleSignInButtonProps) {
  const btnRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const clientId = ((import.meta as any).env?.VITE_GOOGLE_CLIENT_ID as string) || "36304482048-lgbmcjnj8p6u5asg8ps0jilbj43n5ign.apps.googleusercontent.com";

    if (!clientId) {
      console.warn('VITE_GOOGLE_CLIENT_ID not set');
      return;
    }

    const initGoogleButton = () => {
      try {
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: handleCredentialResponse,
        });

        if (btnRef.current) {
          window.google.accounts.id.renderButton(btnRef.current, {
            theme: 'outline',
            size: 'large',
            text: mode === 'register' ? 'signup_with' : 'signin_with',
            width: '100%'
          });
        }
      } catch (e) {
        console.error('Google Identity initialization error', e);
      }
    };

    if (window.google && window.google.accounts) {
      initGoogleButton();
    } else {
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.onload = initGoogleButton;
      document.body.appendChild(script);
    }
  }, [mode]);

  const handleCredentialResponse = async (response: any) => {
    const token = response?.credential;
    if (!token) {
      console.error('No credential returned from Google');
      return;
    }

    try {
      const res = mode === 'register'
        ? await googleRegister(token)
        : await googleLogin(token);

      if (!res || !res.jwtToken) {
        alert(res?.message || (mode === 'register' ? 'Google registration failed' : 'Google login failed'));
        return;
      }

      localStorage.setItem('authToken', res.jwtToken);
      if (res.id) localStorage.setItem('userId', res.id.toString());
      if (res.email) localStorage.setItem('userEmail', res.email);

      window.location.href = '/';
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : (mode === 'register' ? 'Google registration failed' : 'Google login failed');
      console.error('Google auth error', err);
      alert(errorMessage);

      if (mode === 'register' && /already exists|please log in|đã tồn tại/i.test(errorMessage)) {
        window.location.href = '/login';
      }
    }
  };

  return (
    <div className="mt-4 w-full">
      <div ref={btnRef} className="w-full" />
    </div>
  );
}