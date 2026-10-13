/**
 * Security Event Logger - OWASP A09 (Security Logging and Alerting Failures)
 * Mencatat peristiwa keamanan dengan informasi kontekstual yang aman,
 * tanpa mengekspos kata sandi, token otentikasi, atau data pribadi sensitif.
 */

export type SecurityEventType =
  | 'AUTH_LOGIN_SUCCESS'
  | 'AUTH_LOGIN_FAILED'
  | 'AUTH_RATE_LIMITED'
  | 'ACCESS_DENIED_ROUTE'
  | 'INVALID_FILE_UPLOAD'
  | 'XSS_ATTEMPT_SANITIZED'
  | 'EXCEPTION_CAUGHT';

export interface SecurityEventPayload {
  type: SecurityEventType;
  message: string;
  context?: Record<string, unknown>;
}

function sanitizeContext(ctx?: Record<string, unknown>): Record<string, unknown> {
  if (!ctx) return {};
  const sanitized: Record<string, unknown> = {};

  for (const [key, val] of Object.entries(ctx)) {
    // Sensor field-field rahasia
    if (/password|token|secret|key|authorization/i.test(key)) {
      sanitized[key] = '[REDACTED]';
    } else if (typeof val === 'string' && val.length > 200) {
      sanitized[key] = val.slice(0, 200) + '...[TRUNCATED]';
    } else {
      sanitized[key] = val;
    }
  }

  return sanitized;
}

export function logSecurityEvent(payload: SecurityEventPayload): void {
  const timestamp = new Date().toISOString();
  const safeContext = sanitizeContext(payload.context);

  const logEntry = {
    timestamp,
    level: payload.type.includes('SUCCESS') ? 'INFO' : 'WARN',
    type: payload.type,
    message: payload.message,
    ...safeContext,
  };

  // Di production, bisa diarahkan ke Supabase edge function atau syslog eksternal
  if (process.env.NODE_ENV === 'production') {
    // Mode produksi: log ringkas tanpa verbose data mentah
    console.warn(`[SEC-AUDIT] ${payload.type}: ${payload.message}`);
  } else {
    // Mode dev
    console.info(`[SEC-AUDIT]`, logEntry);
  }
}
