import { initializeApp } from "firebase/app";
import { getAuth} from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
    apiKey: "AIzaSyDMxWkgEFUn2s7cxRv1yHUvj-9mgbYKqRU",
  authDomain: "blog-74bc7.firebaseapp.com",
  projectId: "blog-74bc7",
  storageBucket: "blog-74bc7.firebasestorage.app",
  messagingSenderId: "705969079878",
  appId: "1:705969079878:web:3c247d5ca613f72b9d6c47"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };

