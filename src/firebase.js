import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyAUp-o-42RZ5BcrHL1dxXPPgUGnr1c8qn4',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'houry-premium-plates.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'houry-premium-plates',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'houry-premium-plates.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '527748050741',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:527748050741:web:c261e9bb96048132d3e67c',
}

const app = initializeApp(firebaseConfig)

export const auth = getAuth(app)
export const db = getFirestore(app)
export const adminUid = 'r4PGVLrZVxRSrKnR8efDq3e49e03'
