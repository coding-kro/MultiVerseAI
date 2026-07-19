import { signInWithPopup } from 'firebase/auth';
import { auth, googleProvider } from '../utils/firebase.js';
import { api } from '../utils/axios.js';
import { FcGoogle } from 'react-icons/fc';
import { useDispatch, useSelector } from 'react-redux';
import { setUserdata } from '../redux/userSlice.js';
import Sidebar from '../components/Sidebar.jsx';
import ChatArea from '../components/ChatArea.jsx';
import Artifact from '../components/Artifact.jsx';

const Home = () => {
  const { userData } = useSelector((state) => state.user);
  const dispatch = useDispatch();

  const handleLogin = async (token) => {
    try {
      const { data } = await api.post('/api/auth/login', { token });
      dispatch(setUserdata(data));
    } catch (err) {
      console.error('Backend login error:', err);
    }
  };

  const googleLogin = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const token = await result.user.getIdToken();
      await handleLogin(token);
    } catch (err) {
      console.error('Firebase Auth error:', err);
      if (err.code !== 'auth/popup-closed-by-user') {
        alert('Google sign-in failed. Please try again.');
      }
    }
  };

  // 1. If NOT logged in, show a dedicated, centered login page
  if (!userData) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-[#0d0f14] text-white">
        <div className="w-96 bg-[#13151c] border border-white/10 rounded-2xl p-7 flex flex-col gap-6 shadow-2xl">
          <div className="space-y-2 text-center">
            <h2 className="text-xl font-bold text-white tracking-tight">
              Welcome to MultiVerse AI
            </h2>
            <p className="text-sm text-slate-400">
              Please sign in to continue using the app.
            </p>
          </div>

          <button
            onClick={googleLogin}
            className="w-full flex items-center justify-center gap-3 py-3 rounded-xl bg-white text-gray-800 font-medium shadow-md transition-all duration-200 hover:bg-gray-100 hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] active:bg-gray-200 cursor-pointer"
          >
            <FcGoogle size={20} />
            Continue with Google
          </button>
        </div>
      </div>
    );
  }

  // 2. If logged in, show the full workspace layout
  return (
    <div className="h-screen flex bg-[#0d0f14] text-white overflow-hidden">
      <Sidebar />
      <ChatArea />
      <Artifact />
    </div>
  );
};

export default Home;
