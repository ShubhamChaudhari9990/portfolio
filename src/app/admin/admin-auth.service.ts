import { Injectable, NgZone, OnDestroy } from '@angular/core';
import { getApp, getApps, initializeApp } from 'firebase/app';
import {
  Auth,
  GoogleAuthProvider,
  User,
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { BehaviorSubject } from 'rxjs';
import { environment } from 'src/environments/environment';

export const ALLOWED_ADMIN_EMAIL = 'shubhamchaudhari9990@gmail.com';

export interface AdminAuthState {
  loading: boolean;
  signingIn: boolean;
  user: User | null;
  error: string | null;
  deniedEmail: string | null;
}

@Injectable()
export class AdminAuthService implements OnDestroy {
  private readonly auth: Auth;
  private readonly unsubscribeAuth: () => void;
  private rejectionInProgress = false;

  private readonly stateSubject = new BehaviorSubject<AdminAuthState>({
    loading: true,
    signingIn: false,
    user: null,
    error: null,
    deniedEmail: null,
  });

  readonly state$ = this.stateSubject.asObservable();

  constructor(private ngZone: NgZone) {
    const app = getApps().length > 0 ? getApp() : initializeApp(environment.firebaseConfig);
    this.auth = getAuth(app);

    this.unsubscribeAuth = onAuthStateChanged(
      this.auth,
      (user) => {
        if (!user) {
          if (this.rejectionInProgress) {
            this.rejectionInProgress = false;
            return;
          }
          this.patchState({
            loading: false,
            user: null,
          });
          return;
        }

        if (this.isAuthorizedAdmin(user)) {
          this.patchState({
            loading: false,
            signingIn: false,
            user,
            error: null,
            deniedEmail: null,
          });
        } else {
          void this.rejectUnauthorizedUser(user.email);
        }
      },
      (err: any) => {
        const code = err?.code || 'unknown';
        this.patchState({
          loading: false,
          signingIn: false,
          user: null,
          error: `Unable to initialize authentication (${code}).`,
        });
      }
    );
  }

  ngOnDestroy(): void {
    this.unsubscribeAuth();
  }

  async signInWithGoogle(): Promise<void> {
    this.patchState({
      signingIn: true,
      error: null,
      deniedEmail: null,
    });

    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });

      const result = await signInWithPopup(this.auth, provider);
      const user = result.user;

      if (!this.isAuthorizedAdmin(user)) {
        await this.rejectUnauthorizedUser(user?.email ?? null);
        return;
      }

      this.patchState({
        loading: false,
        signingIn: false,
        user,
        error: null,
        deniedEmail: null,
      });
    } catch (err: any) {
      const code = err?.code || '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        this.patchState({ signingIn: false, error: null });
        return;
      }

      console.error('Admin Google sign-in error:', err);

      let message = 'Google sign-in failed. Please try again.';
      if (code === 'auth/unauthorized-domain') {
        message =
          'This domain is not authorized for Google Sign-In. Add it in Firebase Console → Authentication → Settings → Authorized domains.';
      } else if (code === 'auth/popup-blocked') {
        message = 'Sign-in popup was blocked by your browser. Please allow popups and try again.';
      } else if (code === 'auth/operation-not-allowed' || code === 'auth/configuration-not-found') {
        message =
          'Google Sign-In is not enabled yet in Firebase Console. Enable it under Authentication → Sign-in method → Google.';
      } else if (code === 'auth/network-request-failed') {
        message = 'Network error during sign-in. Please check your internet connection.';
      } else if (code) {
        message = `Google sign-in failed (${code}).`;
      }

      this.patchState({
        loading: false,
        signingIn: false,
        user: null,
        error: message,
      });
    }
  }

  async signOut(): Promise<void> {
    this.patchState({ error: null, deniedEmail: null });
    await signOut(this.auth);
    this.patchState({ user: null, loading: false, signingIn: false });
  }

  private isAuthorizedAdmin(user: User | null): boolean {
    if (!user || !user.email || !user.emailVerified) {
      return false;
    }
    return user.email.trim().toLowerCase() === ALLOWED_ADMIN_EMAIL.toLowerCase();
  }

  private async rejectUnauthorizedUser(email: string | null): Promise<void> {
    this.rejectionInProgress = true;
    await signOut(this.auth).catch(() => {
      // Ensure local UI stays locked even if signOut rejects.
    });
    this.patchState({
      loading: false,
      signingIn: false,
      user: null,
      deniedEmail: email,
      error: 'Access denied. Only the authorized administrator Google account can access this panel.',
    });
  }

  private patchState(partial: Partial<AdminAuthState>): void {
    this.ngZone.run(() => {
      this.stateSubject.next({
        ...this.stateSubject.value,
        ...partial,
      });
    });
  }
}
