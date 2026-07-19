// ============================================================
// MRS Chat — Authentication Service
// Firebase Auth with email/password + user profile creation
// ============================================================

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  updateProfile,
  User as FirebaseUser,
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from './firebase';
import { generateUniqueUserCode, registerUserCode } from '@/utils/userCode';
import { User } from '@/types';

/**
 * Register a new user with email and password.
 * Creates a Firestore user profile and generates a unique 10-digit code.
 */
export async function registerUser(
  email: string,
  password: string,
  displayName: string
): Promise<User> {
  // 1. Create Firebase Auth account
  const credential = await createUserWithEmailAndPassword(auth, email, password);
  const firebaseUser = credential.user;

  // 2. Update display name in Firebase Auth
  await updateProfile(firebaseUser, { displayName });

  // 3. Generate unique 10-digit user code
  const userCode = await generateUniqueUserCode();

  // 4. Create Firestore user document
  const userData: Omit<User, 'uid'> = {
    displayName,
    email,
    avatarUrl: null,
    userCode,
    createdAt: serverTimestamp() as any,
    lastSeen: serverTimestamp() as any,
    isOnline: true,
    connections: [],
  };

  await setDoc(doc(db, 'users', firebaseUser.uid), userData);

  // 5. Register the user code in the lookup collection
  await registerUserCode(userCode, firebaseUser.uid);

  return {
    uid: firebaseUser.uid,
    ...userData,
  };
}

/**
 * Sign in an existing user with email and password.
 */
export async function loginUser(
  email: string,
  password: string
): Promise<User> {
  const credential = await signInWithEmailAndPassword(auth, email, password);
  const user = await getUserProfile(credential.user.uid);

  if (!user) {
    throw new Error('User profile not found');
  }

  // Update online status
  await setDoc(
    doc(db, 'users', credential.user.uid),
    { isOnline: true, lastSeen: serverTimestamp() },
    { merge: true }
  );

  return user;
}

/**
 * Sign out the current user.
 */
export async function signOut(): Promise<void> {
  const user = auth.currentUser;
  if (user) {
    await setDoc(
      doc(db, 'users', user.uid),
      { isOnline: false, lastSeen: serverTimestamp() },
      { merge: true }
    );
  }
  await firebaseSignOut(auth);
}

/**
 * Get a user's profile from Firestore.
 */
export async function getUserProfile(uid: string): Promise<User | null> {
  const userDoc = await getDoc(doc(db, 'users', uid));
  if (!userDoc.exists()) return null;

  return {
    uid: userDoc.id,
    ...userDoc.data(),
  } as User;
}

/**
 * Listen for auth state changes.
 */
export function onAuthChange(
  callback: (user: FirebaseUser | null) => void
): () => void {
  return onAuthStateChanged(auth, callback);
}

/**
 * Get the currently signed-in Firebase user.
 */
export function getCurrentFirebaseUser(): FirebaseUser | null {
  return auth.currentUser;
}
