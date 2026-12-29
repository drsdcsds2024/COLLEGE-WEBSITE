document.addEventListener('DOMContentLoaded', function () {
  if (document.querySelector('.admin-login-link')) return;
  const link = document.createElement('a');
  link.href = 'admin.html';
  link.textContent = 'Admin Login';
  link.className = 'admin-login-link';
  const footer = document.querySelector('footer');
  if (footer) { footer.appendChild(link); }
  else { const wrap = document.createElement('div'); wrap.className = 'admin-link-footer'; wrap.appendChild(link); document.body.appendChild(wrap); }
});
