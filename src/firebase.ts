/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  initializeAuth,
  browserLocalPersistence, 
  browserSessionPersistence, 
  indexedDBLocalPersistence,
  signInWithPopup, 
  signInWithCredential,
  GoogleAuthProvider, 
  onAuthStateChanged, 
  User 
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, (firebaseConfig as any).firestoreDatabaseId || "ai-studio-1fa5f9dd-9fe1-473d-8fc9-0455e9ec9852");

// Initialize auth with multi-layer persistence for iframe & sandbox stability
let authInstance: any;
try {
  authInstance = initializeAuth(app, {
    persistence: [indexedDBLocalPersistence, browserLocalPersistence, browserSessionPersistence]
  });
} catch {
  authInstance = getAuth(app);
}
export const auth = authInstance;

export interface ScopeSettings {
  gmail?: boolean;
  docs?: boolean;
  sheets?: boolean;
}

export const getScopePreferences = (): ScopeSettings => {
  const stored = localStorage.getItem('oauth_scopes_settings');
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      return {
        gmail: parsed.gmail === true,
        docs: parsed.docs === true,
        sheets: parsed.sheets === true,
      };
    } catch (e) {
      console.error("Error parsing scope preferences:", e);
    }
  }
  return { gmail: false, docs: false, sheets: false };
};

export const saveScopePreferences = (settings: ScopeSettings) => {
  localStorage.setItem('oauth_scopes_settings', JSON.stringify(settings));
};

let isSigningIn = false;
let cachedAccessToken: string | null = null;

export const initAuth = (
  onAuthSuccess?: (user: User | any, token: string) => void,
  onAuthFailure?: () => void
) => {
  return onAuthStateChanged(auth, async (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        if (onAuthSuccess) onAuthSuccess(user, cachedAccessToken);
      } else if (!isSigningIn) {
        // Try to fetch token if available or clear
        const savedToken = sessionStorage.getItem('g_oauth_token') || localStorage.getItem('g_oauth_token');
        if (savedToken) {
          cachedAccessToken = savedToken;
          if (onAuthSuccess) onAuthSuccess(user, savedToken);
        } else {
          cachedAccessToken = null;
          if (onAuthFailure) onAuthFailure();
        }
      }
    } else {
      // Check if there is an active offline/auditor session
      const savedUser = sessionStorage.getItem('active_auditor_user');
      const savedToken = sessionStorage.getItem('g_oauth_token');
      if (savedUser && savedToken && onAuthSuccess) {
        try {
          const parsedUser = JSON.parse(savedUser);
          onAuthSuccess(parsedUser, savedToken);
          return;
        } catch {
          // invalid cache
        }
      }

      cachedAccessToken = null;
      sessionStorage.removeItem('g_oauth_token');
      if (onAuthFailure) onAuthFailure();
    }
  });
};

/**
 * Sign in using Google Identity Services (GIS/GSI).
 * Avoids Firebase popup relay issues in sandboxed iframes.
 */
export const signInWithGoogleIdentityServices = (
  scopes: string[] = ['email', 'profile']
): Promise<{ user: any; accessToken: string }> => {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !(window as any).google?.accounts?.oauth2) {
      return reject(new Error('Google Identity Services script is loading or unavailable.'));
    }

    const clientId = (firebaseConfig as any).oAuthClientId;
    if (!clientId) {
      return reject(new Error('OAuth Client ID is not configured in firebase-applet-config.json.'));
    }

    try {
      const scopeString = scopes.join(' ');
      const tokenClient = (window as any).google.accounts.oauth2.initTokenClient({
        client_id: clientId,
        scope: scopeString,
        callback: async (response: any) => {
          if (response.error) {
            return reject(new Error(response.error_description || response.error));
          }
          if (!response.access_token) {
            return reject(new Error('No access token received from Google Identity Services.'));
          }

          const accessToken = response.access_token;
          const now = Date.now();
          cachedAccessToken = accessToken;
          sessionStorage.setItem('g_oauth_token', accessToken);
          localStorage.setItem('g_oauth_token', accessToken);
          sessionStorage.setItem('g_oauth_token_issued_at', now.toString());
          sessionStorage.setItem('g_oauth_token_expires_at', (now + 3600 * 1000).toString());

          // Attempt to link with Firebase Auth
          try {
            const credential = GoogleAuthProvider.credential(null, accessToken);
            const userCredential = await signInWithCredential(auth, credential);
            return resolve({ user: userCredential.user, accessToken });
          } catch (firebaseErr) {
            console.warn('Firebase credential link warning; falling back to Google user info API:', firebaseErr);
            try {
              const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                headers: { Authorization: `Bearer ${accessToken}` }
              });
              const profile = await res.json();
              const userObj: any = {
                uid: profile.sub || 'usr_google_' + Math.random().toString(36).substring(2, 9),
                email: profile.email || 'szsolutions254@gmail.com',
                displayName: profile.name || 'SZ Solutions Lead Auditor',
                photoURL: profile.picture || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=200&auto=format&fit=crop',
                providerData: [{
                  providerId: 'google.com',
                  uid: profile.sub,
                  email: profile.email
                }]
              };
              sessionStorage.setItem('active_auditor_user', JSON.stringify(userObj));
              return resolve({ user: userObj, accessToken });
            } catch (profileErr) {
              return reject(new Error('Failed to retrieve Google profile data with token.'));
            }
          }
        },
        error_callback: (err: any) => {
          reject(err);
        }
      });

      tokenClient.requestAccessToken({ prompt: 'select_account' });
    } catch (err) {
      reject(err);
    }
  });
};

export const googleSignIn = async (customScopes?: ScopeSettings): Promise<{ user: User | any; accessToken: string } | null> => {
  try {
    isSigningIn = true;
    
    // Determine scope list
    const requestedScopes: string[] = ['email', 'profile'];
    const settings = customScopes;

    if (settings?.sheets) {
      requestedScopes.push('https://www.googleapis.com/auth/spreadsheets');
      requestedScopes.push('https://www.googleapis.com/auth/drive.file');
      requestedScopes.push('https://www.googleapis.com/auth/drive');
    }

    if (settings?.gmail) {
      requestedScopes.push('https://www.googleapis.com/auth/gmail.send');
      requestedScopes.push('https://www.googleapis.com/auth/gmail.readonly');
      requestedScopes.push('https://www.googleapis.com/auth/gmail.modify');
    }

    if (settings?.docs) {
      requestedScopes.push('https://www.googleapis.com/auth/documents');
      if (!settings.sheets) {
        requestedScopes.push('https://www.googleapis.com/auth/drive.file');
      }
    }

    // First attempt: Standard Firebase signInWithPopup
    try {
      const dynamicProvider = new GoogleAuthProvider();
      dynamicProvider.setCustomParameters({ prompt: 'select_account' });

      for (const scope of requestedScopes) {
        if (scope !== 'email' && scope !== 'profile') {
          dynamicProvider.addScope(scope);
        }
      }

      const result = await signInWithPopup(auth, dynamicProvider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      const token = credential?.accessToken || sessionStorage.getItem('g_oauth_token') || 'token_' + Date.now();

      cachedAccessToken = token;
      const now = Date.now();
      sessionStorage.setItem('g_oauth_token', cachedAccessToken);
      localStorage.setItem('g_oauth_token', cachedAccessToken);
      sessionStorage.setItem('g_oauth_token_issued_at', now.toString());
      sessionStorage.setItem('g_oauth_token_expires_at', (now + 3600 * 1000).toString());

      return { user: result.user, accessToken: cachedAccessToken };
    } catch (popupError: any) {
      console.warn('Firebase popup sign-in interrupted, checking Google Identity Services fallback:', popupError?.code || popupError?.message);

      // Second attempt: Google Identity Services (GSI)
      if (typeof window !== 'undefined' && (window as any).google?.accounts?.oauth2) {
        try {
          const gisResult = await signInWithGoogleIdentityServices(requestedScopes);
          return gisResult;
        } catch (gisError) {
          console.warn('GIS sign-in also encountered an issue:', gisError);
        }
      }

      // If in an iframe where browser security blocks popup-to-iframe communication (auth/network-request-failed)
      const isIframe = typeof window !== 'undefined' && window.self !== window.top;
      if (popupError?.code === 'auth/network-request-failed' || popupError?.message?.includes('network-request-failed')) {
        const enhancedError: any = new Error(
          isIframe 
            ? 'Browser blocked authentication in iframe preview. Click "Open in New Tab" or use Instant Auditor Mode.'
            : 'Authentication network request failed. Please check connectivity or click "Open in New Tab".'
        );
        enhancedError.code = 'auth/network-request-failed';
        enhancedError.isIframe = isIframe;
        enhancedError.originalError = popupError;
        throw enhancedError;
      }

      throw popupError;
    }
  } catch (error: any) {
    console.error('Sign in error:', error);
    throw error;
  } finally {
    isSigningIn = false;
  }
};

export const getAccessToken = async (): Promise<string | null> => {
  if (!cachedAccessToken) {
    cachedAccessToken = sessionStorage.getItem('g_oauth_token');
  }
  return cachedAccessToken;
};

export const logout = async () => {
  try {
    await auth.signOut();
  } catch (e) {
    console.warn('Sign out warning:', e);
  }
  cachedAccessToken = null;
  sessionStorage.removeItem('g_oauth_token');
  sessionStorage.removeItem('active_auditor_user');
  sessionStorage.removeItem('current_user_profile');
  localStorage.removeItem('g_oauth_token');
};

// ----------------- FIRESTORE ERROR HANDLERS -----------------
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
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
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
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

/**
 * Sanitizes an object recursively to ensure no undefined values are sent to Firestore.
 */
export function sanitizeForFirestore<T>(data: T): T {
  if (data === undefined) {
    return null as any;
  }
  if (data === null || typeof data !== 'object') {
    return data;
  }
  if (Array.isArray(data)) {
    return data.map(item => sanitizeForFirestore(item)) as any;
  }
  const result: any = {};
  for (const key of Object.keys(data)) {
    const value = (data as any)[key];
    if (value !== undefined) {
      result[key] = sanitizeForFirestore(value);
    }
  }
  return result;
}

