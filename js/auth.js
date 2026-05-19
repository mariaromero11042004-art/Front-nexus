
const style = document.createElement('style');
style.textContent = `
  @keyframes spin { to { transform: rotate(360deg); } }
  .spin { display: inline-block; animation: spin 0.7s linear infinite; }
  .field-input input.invalid {
    border-color: rgba(239,68,68,0.55) !important;
    background: rgba(239,68,68,0.04) !important;
  }
  .field-error-msg {
    font-size: 0.75rem;
    color: #ef4444;
    margin-top: -0.2rem;
    display: flex;
    align-items: center;
    gap: 0.3rem;
  }
`;
document.head.appendChild(style);

document.querySelectorAll('[id^="toggle"]').forEach(btn => {
  btn.addEventListener('click', () => {
    const targetId = btn.id === 'togglePassword' ? 'password'
                   : btn.id === 'toggleRegPassword' ? 'regPassword'
                   : btn.id === 'toggleConfirmPassword' ? 'confirmPassword' : null;
    if (!targetId) return;
    const input = document.getElementById(targetId);
    const icon  = btn.querySelector('i');
    if (input.type === 'password') { input.type = 'text'; icon.className = 'ri-eye-line'; }
    else { input.type = 'password'; icon.className = 'ri-eye-off-line'; }
  });
});

const regPassword = document.getElementById('regPassword');
const strengthFill = document.getElementById('strengthFill');
const strengthLabel = document.getElementById('strengthLabel');
if (regPassword) {
  regPassword.addEventListener('input', () => {
    const val = regPassword.value;
    let score = 0;
    if (val.length >= 8) score++;
    if (/[A-Z]/.test(val)) score++;
    if (/[0-9]/.test(val)) score++;
    if (/[^A-Za-z0-9]/.test(val)) score++;
    const levels = [
      { pct: '0%', color: 'transparent', label: '' },
      { pct: '25%', color: '#ef4444', label: 'Débil' },
      { pct: '50%', color: '#f59e0b', label: 'Regular' },
      { pct: '75%', color: '#3b82f6', label: 'Buena' },
      { pct: '100%', color: '#00e5ff', label: 'Fuerte' },
    ];
    const lvl = levels[score] || levels[0];
    if (strengthFill) { strengthFill.style.width = lvl.pct; strengthFill.style.background = lvl.color; }
    if (strengthLabel) strengthLabel.textContent = lvl.label;
  });
}

function setFieldError(inputEl, msg) {
  if (!inputEl) return;
  clearFieldError(inputEl);
  inputEl.classList.add('invalid');
  const err = document.createElement('div');
  err.className = 'field-error-msg';
  err.innerHTML = '<i class="ri-error-warning-line"></i>' + msg;
  inputEl.closest('.field-group')?.appendChild(err);
}
function clearFieldError(inputEl) {
  if (!inputEl) return;
  inputEl.classList.remove('invalid');
  inputEl.closest('.field-group')?.querySelector('.field-error-msg')?.remove();
}
function isValidEmail(e) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e); }
function isValidPhone(p) { return /^[0-9\s\+\-\(\)]{7,15}$/.test(p); }
function isOnlyLetters(s) { return /^[A-Za-záéíóúÁÉÍÓÚñÑüÜ\s\-']+$/.test(s); }

function enforceNumericPhone(el) {
  if (!el) return;
  el.addEventListener('keypress', e => { if (!/[0-9\s\+\-\(\)]/.test(e.key) && !e.ctrlKey) e.preventDefault(); });
}
function enforceLettersOnly(el) {
  if (!el) return;
  el.addEventListener('keypress', e => { if (!/[A-Za-záéíóúÁÉÍÓÚñÑüÜ\s\-']/.test(e.key) && !e.ctrlKey) e.preventDefault(); });
}
enforceLettersOnly(document.getElementById('firstName'));
enforceLettersOnly(document.getElementById('lastName'));
enforceNumericPhone(document.getElementById('regPhone'));

['firstName','lastName','regEmail','regPassword','confirmPassword','regPhone','regCity','regAddress','regCedula'].forEach(id => {
  const el = document.getElementById(id);
  if (el) el.addEventListener('input', () => clearFieldError(el));
});

function showBanner(el, msg, msgEl) {
  if (msgEl) msgEl.textContent = msg;
  else { const s = el?.querySelector('span'); if (s) s.textContent = msg; }
  if (el) el.style.display = 'flex';
}

const loginBtn   = document.getElementById('loginBtn');
const loginError = document.getElementById('loginError');

if (loginBtn) {
  loginBtn.addEventListener('click', async () => {
    const emailEl    = document.getElementById('email');
    const passwordEl = document.getElementById('password');
    const email      = emailEl.value.trim();
    const password   = passwordEl.value;

    loginError.style.display = 'none';
    clearFieldError(emailEl);
    clearFieldError(passwordEl);

    let valid = true;
    if (!email) { setFieldError(emailEl, 'Ingresa tu correo electrónico.'); valid = false; }
    else if (!isValidEmail(email)) { setFieldError(emailEl, 'Correo no válido.'); valid = false; }
    if (!password) { setFieldError(passwordEl, 'Ingresa tu contraseña.'); valid = false; }
    if (!valid) return;

    loginBtn.innerHTML = '<i class="ri-loader-4-line spin"></i> Ingresando…';
    loginBtn.disabled = true;

    try {
      await Auth.login(email, password);
      window.location.href = '/';
    } catch (err) {
      loginBtn.innerHTML = '<span>Ingresar a mi cuenta</span><i class="ri-arrow-right-line"></i>';
      loginBtn.disabled = false;
      showBanner(loginError, err.message || 'Correo o contraseña incorrectos.');
    }
  });
}

const registerBtn     = document.getElementById('registerBtn');
const registerError   = document.getElementById('registerError');
const registerSuccess = document.getElementById('registerSuccess');
const registerErrMsg  = document.getElementById('registerErrorMsg');

if (registerBtn) {
  registerBtn.addEventListener('click', async () => {
    const f = {
      firstName: document.getElementById('firstName'),
      lastName:  document.getElementById('lastName'),
      email:     document.getElementById('regEmail'),
      password:  document.getElementById('regPassword'),
      confirm:   document.getElementById('confirmPassword'),
      phone:     document.getElementById('regPhone'),
      city:      document.getElementById('regCity'),
      address:   document.getElementById('regAddress'),
      cedula:    document.getElementById('regCedula'),
    };

    if (registerError)   registerError.style.display   = 'none';
    if (registerSuccess) registerSuccess.style.display = 'none';
    Object.values(f).forEach(el => { if (el) clearFieldError(el); });

    const firstName = f.firstName?.value.trim() || '';
    const lastName  = f.lastName?.value.trim()  || '';
    const email     = f.email?.value.trim()     || '';
    const password  = f.password?.value         || '';
    const confirm   = f.confirm?.value           || '';
    const phone     = f.phone?.value.trim()     || '';
    const city      = f.city?.value.trim()      || '';
    const address   = f.address?.value.trim()   || '';
    const cedula    = f.cedula?.value.trim()     || '';


    let valid = true;
    if (!firstName)                     { setFieldError(f.firstName, 'El nombre es obligatorio.'); valid = false; }
    else if (!isOnlyLetters(firstName)) { setFieldError(f.firstName, 'Solo letras permitidas.'); valid = false; }
    if (!lastName)                      { setFieldError(f.lastName, 'El apellido es obligatorio.'); valid = false; }
    else if (!isOnlyLetters(lastName))  { setFieldError(f.lastName, 'Solo letras permitidas.'); valid = false; }
    if (!email)                         { setFieldError(f.email, 'El correo es obligatorio.'); valid = false; }
    else if (!isValidEmail(email))      { setFieldError(f.email, 'Formato inválido.'); valid = false; }
    if (!password)                      { setFieldError(f.password, 'La contraseña es obligatoria.'); valid = false; }
    else if (password.length < 8)       { setFieldError(f.password, 'Mínimo 8 caracteres.'); valid = false; }
    if (!confirm)                       { setFieldError(f.confirm, 'Confirma tu contraseña.'); valid = false; }
    else if (confirm !== password)      { setFieldError(f.confirm, 'Las contraseñas no coinciden.'); valid = false; }
    if (!phone)                         { setFieldError(f.phone, 'El teléfono es obligatorio.'); valid = false; }
    else if (!isValidPhone(phone))      { setFieldError(f.phone, 'Solo números (7-15 dígitos).'); valid = false; }
    if (!city)                          { setFieldError(f.city, 'La ciudad es obligatoria.'); valid = false; }
    if (!address)                       { setFieldError(f.address, 'La dirección es obligatoria.'); valid = false; }
    if (f.cedula) {
      if (!cedula)                      { setFieldError(f.cedula, 'La cédula es obligatoria.'); valid = false; }
      else if (!/^\d+$/.test(cedula))   { setFieldError(f.cedula, 'Solo números.'); valid = false; }
    }
    if (!valid) return;

    registerBtn.innerHTML = '<i class="ri-loader-4-line spin"></i> Creando cuenta…';
    registerBtn.disabled = true;

    try {
      await Auth.registro({
        correo_electronico: email,
        contrasena: password,
        nombre: firstName,
        apellido: lastName,
        cedula: parseInt(cedula) || 0,
        telefono: phone,
        ciudad: city,
        direccion: address
      });
      if (registerSuccess) registerSuccess.style.display = 'flex';
      setTimeout(() => { window.location.href = './login.html'; }, 1800);
    } catch (err) {
      registerBtn.innerHTML = '<span>Crear cuenta</span><i class="ri-arrow-right-line"></i>';
      registerBtn.disabled = false;
      showBanner(registerError, err.message || 'Error al crear la cuenta.', registerErrMsg);
    }
  });
}
