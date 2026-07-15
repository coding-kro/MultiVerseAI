import { useState } from 'react';
import { signInWithPopup } from 'firebase/auth';
import { auth, googleProvider } from '../utils/firebase.js';
import { api } from '../utils/axios.js';

const Home = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleLogin = async (token) => {
    try {
      const { data } = await api.post('/auth/login', { token });

      setUser(data.user);
      setError(null);
    } catch (err) {
      console.error('Backend login error:', err);
      setError('Failed to sync account with database.');
    }
  };

  const googleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);

      const token = await result.user.getIdToken();

      await handleLogin(token);
    } catch (err) {
      console.error('Firebase Auth error:', err);

      if (err.code !== 'auth/popup-closed-by-user') {
        setError('Google sign-in failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full h-screen bg-black flex flex-col items-center justify-center gap-4 text-white">
      {user ? (
        <div className="text-center">
          <img
            src={user.avatar}
            alt={user.name}
            className="w-16 h-16 rounded-full mx-auto mb-2 border-2 border-white"
          />
          <h2 className="text-xl">Welcome back, {user.name}!</h2>
          <p className="text-gray-400 text-sm">{user.email}</p>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-2">
          <button
            onClick={googleLogin}
            disabled={loading}
            className="w-56 h-14 bg-white text-black font-semibold rounded shadow hover:bg-gray-200 transition disabled:opacity-50"
          >
            {loading ? 'Logging in...' : 'Login With Google'}
          </button>
          {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
        </div>
      )}
    </div>
  );
};

export default Home;
