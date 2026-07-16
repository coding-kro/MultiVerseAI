import { signInWithPopup } from 'firebase/auth';
import { auth, googleProvider } from '../utils/firebase.js';
import { api } from '../utils/axios.js';
import { FcGoogle } from 'react-icons/fc';
import { useDispatch, useSelector } from 'react-redux';
import { setUserdata } from '../redus/userSlice.js';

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
      console.log(result);

      const token = await result.user.getIdToken();
      console.log(token);

      await handleLogin(token);
    } catch (err) {
      console.error('Firebase Auth error:', err);

      if (err.code !== 'auth/popup-closed-by-user') {
        console.log('Google sign-in failed. Please try again.');
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#0f1117] flex items-center justify-center">
      {!userData && (
        <div className=" w-85 bg-[#13151c]  border border-white/10  rounded-2xl p-7 flex flex-col gap-6 shadow-lg transition-all duration-300 hover:shadow-2xl hover:border-white/20 hover:-translate-y-1">
          <div className="space-y-2">
            <h2 className="text-lg font-semibold text-white">
              Welcome to MultiVerse AI
            </h2>

            <p className="text-sm text-slate-400">
              Please sign in to continue using the app.
            </p>
          </div>

          <button
            onClick={googleLogin}
            className="  w-full flex items-center justify-center gap-3  py-3  rounded-xl bg-white  text-gray-800  font-medium  shadow-md   transition-all duration-200  hover:bg-gray-100  hover:shadow-lg    hover:scale-[1.02] active:scale-[0.98] active:bg-gray-200  cursor-pointer"
          >
            <FcGoogle size={18} />
            Continue with Google
          </button>
        </div>
      )}
    </div>
  );
};

export default Home;
