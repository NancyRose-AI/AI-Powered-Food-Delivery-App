import { useEffect, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import { googleLogin } from '../features/auth/authApi';
import { setCredentials } from '../features/auth/authSlice';

const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const isGoogleConfigured = Boolean(googleClientId && !googleClientId.startsWith('your_'));

export default function useGoogleAuth() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const googleInitialized = useRef(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const redirectAfterAuth = (user) => {
    const from = location.state?.from?.pathname;
    const roles = user?.roles || [];
    navigate(roles.includes('restaurant') ? '/restaurant' : from || '/home', { replace: true });
  };

  useEffect(() => {
    if (!isGoogleConfigured || window.google?.accounts?.id) return;
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    document.head.appendChild(script);
  }, []);

  const applyAuthResponse = (data) => {
    dispatch(setCredentials({
      user: data.user,
      accessToken: data.accessToken,
      refreshToken: data.refreshToken
    }));
    redirectAfterAuth(data.user);
  };

  const initializeGoogle = () => {
    if (!isGoogleConfigured) {
      alert('Google sign-in is not configured. Add VITE_GOOGLE_CLIENT_ID in frontend/.env.');
      return false;
    }
    if (!window.google?.accounts?.id) {
      alert('Google sign-in is still loading. Please try again in a moment.');
      return false;
    }
    if (!googleInitialized.current) {
      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: async ({ credential }) => {
          if (!credential) return;
          setGoogleLoading(true);
          try {
            const res = await googleLogin(credential);
            applyAuthResponse(res.data);
          } catch (error) {
            alert(error.response?.data?.message || 'Google sign-in failed');
          } finally {
            setGoogleLoading(false);
          }
        }
      });
      googleInitialized.current = true;
    }
    return true;
  };

  const onGoogleSignIn = () => {
    if (!initializeGoogle()) return;
    window.google.accounts.id.prompt((notification) => {
      if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
        alert('Google sign-in prompt was blocked or dismissed. Check your Google OAuth client and browser settings.');
      }
    });
  };

  return { googleLoading, onGoogleSignIn, applyAuthResponse, redirectAfterAuth };
}
