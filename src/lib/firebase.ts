import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithRedirect, getRedirectResult, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut as firebaseSignOut } from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDocFromServer,
  collection,
  addDoc,
  updateDoc,
  getDocs,
  query,
  where,
  orderBy,
  serverTimestamp,
  Timestamp
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { AnalysisResult, SavedAnalysis } from '../types';

// Initialize Firebase SDK
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();
// Add scopes for additional Google account information
googleProvider.addScope('profile');
googleProvider.addScope('email');
// Set custom parameters
googleProvider.setCustomParameters({
  prompt: 'select_account'
});

export const signInWithGoogle = async () => {
  try {
    console.log('Starting Google sign-in...');
    console.log('Auth instance:', auth);
    console.log('Google provider:', googleProvider);

    await signInWithRedirect(auth, googleProvider);
    console.log('Redirect initiated successfully');
  } catch (error) {
    console.error('Error signing in with Google:', error);
    throw error;
  }
};

export const handleGoogleRedirect = async () => {
  try {
    console.log('Checking for Google redirect result...');
    const result = await getRedirectResult(auth);
    if (result) {
      console.log('Google sign-in successful:', result.user);
      return result.user;
    } else {
      console.log('No redirect result found');
      return null;
    }
  } catch (error) {
    console.error('Error handling Google redirect:', error);
    throw error;
  }
};

export const signUpWithEmail = async (email: string, password: string) => {
  try {
    const result = await createUserWithEmailAndPassword(auth, email, password);
    return result.user;
  } catch (error) {
    console.error('Error signing up with email:', error);
    throw error;
  }
};

export const signInWithEmail = async (email: string, password: string) => {
  try {
    const result = await signInWithEmailAndPassword(auth, email, password);
    return result.user;
  } catch (error) {
    console.error('Error signing in with email:', error);
    throw error;
  }
};

export const signOut = async () => {
  try {
    await firebaseSignOut(auth);
  } catch (error) {
    console.error('Error signing out:', error);
    throw error;
  }
};

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData.map(provider => ({
        providerId: provider.providerId,
        displayName: provider.displayName,
        email: provider.email,
        photoUrl: provider.photoURL
      })) || []
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export const saveAnalysis = async (userId: string, topic: string, result: AnalysisResult, competitorUrls: string[], isPublic: boolean = false, selectedThumbnails: Record<number, string> = {}) => {
  const path = 'analyses';
  try {
    const docRef = await addDoc(collection(db, path), {
      userId,
      videoTopic: topic,
      result,
      competitorUrls,
      isPublic,
      selectedThumbnails,
      createdAt: new Date().toISOString() // Using ISO string as per rules validation
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
};

export const updateAnalysisPublicStatus = async (analysisId: string, isPublic: boolean) => {
  const path = 'analyses';
  try {
    const docRef = doc(db, path, analysisId);
    await updateDoc(docRef, { isPublic });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
};

export const getUserAnalyses = async (userId: string): Promise<SavedAnalysis[]> => {
  const path = 'analyses';
  try {
    const q = query(
      collection(db, path),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as SavedAnalysis));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
};

export const testFirebaseConnection = async () => {
  try {
    console.log('Testing Firebase connection...');
    console.log('Auth:', auth);
    console.log('DB:', db);
    console.log('Google Provider:', googleProvider);

    // Test if we can get the current user
    const currentUser = auth.currentUser;
    console.log('Current user:', currentUser);

    return { success: true, user: currentUser };
  } catch (error) {
    console.error('Firebase connection test failed:', error);
    return { success: false, error };
  }
};
