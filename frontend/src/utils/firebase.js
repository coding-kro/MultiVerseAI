// Import the functions you need from the SDKs you need
import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: 'multiverseai-ba525.firebaseapp.com',
  projectId: 'multiverseai-ba525',
  storageBucket: 'multiverseai-ba525.firebasestorage.app',
  messagingSenderId: '780263081665',
  appId: '1:780263081665:web:d3fd6d441d3d9e4adb3640',
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
