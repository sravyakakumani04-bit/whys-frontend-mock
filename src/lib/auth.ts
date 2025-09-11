import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signInWithEmailAndPassword,
  updateProfile,
  signInWithCredential,
  GoogleAuthProvider,
  applyActionCode,
  User,
} from 'firebase/auth';
import { auth } from './firebase';
import * as Linking from 'expo-linking';

export async function signUpEmailPassword(name: string, email: string, password: string): Promise<User> {
  const displayName = name.trim().replace(/\s+/g, ' ');
  const e = email.trim();

  const { user } = await createUserWithEmailAndPassword(auth, e, password);

  try { await updateProfile(user, { displayName }); } catch {}

  // Deep-link back to your Verify screen, e.g. whys://verify?oobCode=...
  try {
    const url = Linking.createURL('verify');
    await sendEmailVerification(user, { url, handleCodeInApp: true });
  } catch {}

  return user;
}

export async function signInEmailPassword(email: string, password: string): Promise<User> {
  const { user } = await signInWithEmailAndPassword(auth, email.trim(), password);
  return user;
}

export async function signInWithGoogleIdToken(idToken: string) {
  const credential = GoogleAuthProvider.credential(idToken);
  const { user } = await signInWithCredential(auth, credential);
  return user;
}

export const isVerified = (u?: User | null) => !!u?.emailVerified;

// For the VerifyEmail screen
export async function completeEmailVerification(oobCode: string) {
  await applyActionCode(auth, oobCode);
}
