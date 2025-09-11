import type { FirebaseError } from 'firebase/app';
import { AuthErrorCodes } from 'firebase/auth';

export function isFirebaseError(e: unknown): e is FirebaseError {
  return !!e && typeof e === 'object' && 'code' in e && 'message' in e;
}

export function authErrorToMessage(code: string, fallback = 'Something went wrong') {
  switch (code) {
    case AuthErrorCodes.EMAIL_EXISTS:                 // 'auth/email-already-in-use'
      return 'That email is already in use';
    case AuthErrorCodes.INVALID_EMAIL:                // 'auth/invalid-email'
      return 'Invalid email address';
    case AuthErrorCodes.WEAK_PASSWORD:                // 'auth/weak-password'
      return 'Password is too weak';
    
    case AuthErrorCodes.USER_DELETED:                 // 'auth/user-not-found'
      return 'No account found with that email';
    case AuthErrorCodes.INVALID_PASSWORD:             // 'auth/wrong-password'
      return 'Incorrect password';
    case AuthErrorCodes.TOO_MANY_ATTEMPTS_TRY_LATER:  // 'auth/too-many-requests'
      return 'Too many attempts — please wait a minute';
    case AuthErrorCodes.NETWORK_REQUEST_FAILED:       // 'auth/network-request-failed'
      return 'Network error — please try again';
    default:
      return fallback;
  }
}
