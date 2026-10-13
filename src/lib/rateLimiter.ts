/**
 * Client-Side Rate Limiter & Brute Force Protection - OWASP A07 (Authentication Failures)
 * Mencegah serangan brute force pada form login dengan menerapkan cooldown/lockout otomatis.
 */

interface RateLimitState {
  attempts: number;
  lockUntil: number | null;
}

const STORAGE_PREFIX = 'sec_ratelimit_';
const MAX_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 60 * 1000; // 60 detik lockout setelah 5 kali gagal

export class RateLimiter {
  private key: string;

  constructor(actionName: string) {
    this.key = `${STORAGE_PREFIX}${actionName}`;
  }

  private getState(): RateLimitState {
    try {
      const data = sessionStorage.getItem(this.key);
      if (!data) return { attempts: 0, lockUntil: null };
      return JSON.parse(data);
    } catch {
      return { attempts: 0, lockUntil: null };
    }
  }

  private setState(state: RateLimitState): void {
    try {
      sessionStorage.setItem(this.key, JSON.stringify(state));
    } catch {
      // Abaikan jika storage disabled
    }
  }

  /**
   * Cek apakah aksi sedang di-lock
   */
  public isLocked(): { locked: boolean; remainingSeconds: number } {
    const state = this.getState();
    const now = Date.now();

    if (state.lockUntil && state.lockUntil > now) {
      const remainingSeconds = Math.ceil((state.lockUntil - now) / 1000);
      return { locked: true, remainingSeconds };
    }

    if (state.lockUntil && state.lockUntil <= now) {
      // Reset setelah periode lock berakhir
      this.reset();
      return { locked: false, remainingSeconds: 0 };
    }

    return { locked: false, remainingSeconds: 0 };
  }

  /**
   * Catat kegagalan
   */
  public recordFailure(): { locked: boolean; remainingSeconds: number; attempts: number } {
    const state = this.getState();
    const attempts = state.attempts + 1;

    if (attempts >= MAX_ATTEMPTS) {
      const lockUntil = Date.now() + LOCKOUT_DURATION_MS;
      this.setState({ attempts, lockUntil });
      return { locked: true, remainingSeconds: Math.ceil(LOCKOUT_DURATION_MS / 1000), attempts };
    }

    this.setState({ attempts, lockUntil: null });
    return { locked: false, remainingSeconds: 0, attempts };
  }

  /**
   * Reset setelah berhasil
   */
  public reset(): void {
    try {
      sessionStorage.removeItem(this.key);
    } catch {
      // ignore
    }
  }
}
