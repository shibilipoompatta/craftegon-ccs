document.addEventListener('DOMContentLoaded', async () => {
  // If already authenticated as admin, redirect to dashboard
  try {
    const res = await fetch('/api/v1/admin/me');
    if (res.ok) {
      const data = await res.json();
      if (data.authenticated) {
        window.location.href = '/admin/index.html';
        return;
      }
    }
  } catch (e) {}

  const form = document.getElementById('admin-login-form');
  const alertBox = document.getElementById('login-alert');
  const submitBtn = document.getElementById('btn-login-submit');
  const btnText = submitBtn.querySelector('.btn-text');
  const btnSpinner = submitBtn.querySelector('.btn-spinner');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    alertBox.style.display = 'none';

    const email = document.getElementById('admin-email').value.trim();
    const password = document.getElementById('admin-password').value;

    if (!email || !password) {
      alertBox.textContent = 'Please enter both administrator email and passphrase.';
      alertBox.style.display = 'block';
      return;
    }

    submitBtn.disabled = true;
    btnText.style.display = 'none';
    btnSpinner.style.display = 'inline';

    try {
      const loginRes = await fetch('/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const loginData = await loginRes.json();

      if (!loginRes.ok || !loginData.success) {
        throw new Error(loginData.message || 'Authentication rejected. Verify credentials.');
      }

      // Check role permissions
      if (!['managing_partner', 'admin', 'compliance_operator'].includes(loginData.user?.role)) {
        // Log out user if not authorized
        await fetch('/api/v1/auth/logout', { method: 'POST' });
        throw new Error('Access Denied: Your account role does not hold administrator or operator privileges.');
      }

      // Save token to localStorage as backup bearer authorization
      if (loginData.token) {
        localStorage.setItem('craftegon_admin_token', loginData.token);
      }

      window.location.href = '/admin/index.html';
    } catch (err) {
      alertBox.textContent = err.message || 'An error occurred during authentication.';
      alertBox.style.display = 'block';
      submitBtn.disabled = false;
      btnText.style.display = 'inline';
      btnSpinner.style.display = 'none';
    }
  });
});
