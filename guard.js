/**
 * Route guard
 * - روی صفحه ثبت‌نام: اگر کاربر از قبل لاگین است → مستقیم برو فروشگاه
 * - روی صفحه فروشگاه: اگر لاگین نیست → برگرد به ثبت‌نام
 */
const path = window.location.pathname;

async function checkAuth() {
  try {
    const res = await fetch('/api/auth/verify', {
      credentials: 'include',
      headers: { Accept: 'application/json' },
    });
    return res.ok ? await res.json().catch(() => ({})) : null;
  } catch {
    return null;
  }
}

(async () => {
  const user = await checkAuth();

  const isShop = path.endsWith('/shop.html');
  const isAuthPage = path === '/' || path.endsWith('/signup.html');

  if (isAuthPage && user) {
    window.location.replace('/shop.html');
    return;
  }

  if (isShop && !user) {
    window.location.replace('/');
    return;
  }

  // کاربر معتبر است → صفحه را نشان بده
  document.documentElement.classList.add('auth-ready');
})();
