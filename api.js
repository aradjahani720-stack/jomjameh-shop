/**
 * The ONLY file that talks to the backend.
 * UI code calls authApi.sendOtp(...) and handles an ApiError – it never touches fetch().
 *
 * Backend response shapes:
 *   success → { success: true,  message, data }
 *   failure → { success: false, code, message, ...extra }   (extra: retryAfter, attemptsLeft, fields, codeActive)
 */
import { CONFIG } from '../config.js';

export class ApiError extends Error {
  constructor(message, details = {}) {
    super(message);
    this.name = 'ApiError';
    Object.assign(this, details); // code, status, retryAfter, attemptsLeft, fields, codeActive
  }
}

async function post(path, body) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), CONFIG.REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${CONFIG.API_BASE}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      credentials: 'same-origin',
      signal: controller.signal,
    });

    const payload = await response.json().catch(() => null);

    if (!response.ok || !payload?.success) {
      const { message, ...details } = payload ?? {};
      throw new ApiError(message || 'خطای نامشخص از سمت سرور.', { status: response.status, ...details });
    }
    return payload.data;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (err.name === 'AbortError') throw new ApiError('پاسخی از سرور دریافت نشد. دوباره تلاش کنید.', { code: 'TIMEOUT' });
    throw new ApiError('ارتباط با سرور برقرار نشد. اینترنت خود را بررسی کنید.', { code: 'NETWORK' });
  } finally {
    clearTimeout(timer);
  }
}

export const authApi = {
  /** → { expiresIn, resendAfter }  (seconds) */
  sendOtp: (phone) => post('/send-otp', { phone }),
  /** → { user, token, isNewUser } */
  verifyOtp: ({ firstName, lastName, phone, code }) => post('/verify-otp', { firstName, lastName, phone, code }),
};
