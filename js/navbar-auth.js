(function () {
  let user = null;
  if (typeof getSession === 'function') {
    const session = getSession();
    if (session) {
      const u = session.usuario;
      const c = session.cliente;
      user = {
        email: u.correo_electronico,
        name: c ? (c.nombre + ' ' + (c.apellido || '')).trim() : u.nombre,
        rol: u.rol
      };
      localStorage.setItem('nt_user', JSON.stringify(user));
    }
  } else {
    user = JSON.parse(localStorage.getItem('nt_user') || 'null');
  }

  const container = document.getElementById('navActions');
  const navMenu = document.querySelector('.nav-menu');

  const pedidosLink = navMenu ? navMenu.querySelector('a[href="./pedidos.html"]') : null;
  if (pedidosLink) {
    const isAdmin = user && (user.rol === 'admin' || user.rol === 'administrador');
    pedidosLink.style.display = (user && !isAdmin) ? '' : 'none';
  }

  const resenasLink = navMenu ? navMenu.querySelector('a[href="./resenas.html"]') : null;
  if (resenasLink) {
    const isAdmin = user && (user.rol === 'admin' || user.rol === 'administrador');
    resenasLink.style.display = (user && !isAdmin) ? '' : 'none';
  }

  // ── Logout helper ──
  function doLogout() {
    if (typeof Auth !== 'undefined') {
      Auth.logout();
    } else {
      localStorage.removeItem('nt_user');
      localStorage.removeItem('nt_session');
      window.location.href = './login.html';
    }
  }

  if (!container) return;

  const s = document.createElement('style');
  s.textContent = `
    .nav-user-btn {
      display: inline-flex; align-items: center; gap: 0.55rem;
      height: 38px; padding: 0 0.9rem 0 0.5rem;
      border-radius: var(--radius-sm);
      background: var(--glass); border: 1px solid var(--border-light);
      color: var(--text-1); font-size: 0.82rem; font-weight: 600;
      transition: var(--t); cursor: pointer; text-decoration: none;
    }
    .nav-user-btn:hover { background: var(--glass-hover); border-color: rgba(0,229,255,0.25); }
    .nav-avatar {
      width: 26px; height: 26px; border-radius: 50%;
      background: var(--accent-dim); border: 1px solid rgba(0,229,255,0.35);
      display: grid; place-items: center;
      font-family: 'Space Mono', monospace; font-size: 0.6rem; font-weight: 700;
      color: var(--accent); flex-shrink: 0;
    }
    .nav-logout-btn {
      height: 38px; padding: 0 0.9rem; border-radius: var(--radius-sm);
      background: transparent; border: 1px solid var(--border-light);
      color: var(--text-2); font-size: 0.8rem; font-weight: 600;
      cursor: pointer; transition: var(--t);
    }
    .nav-logout-btn:hover { border-color: #ef4444; color: #ef4444; }
    @media(max-width:600px){
      .nav-user-name { display:none !important; }
    }
  `;
  document.head.appendChild(s);

  const cartHTML = `
    <a href="./cart.html" class="icon-btn cart-btn" aria-label="Carrito" style="position:relative">
      <i class="ri-shopping-cart-2-line"></i>
      <span class="cart-badge" id="cartBadge">0</span>
    </a>`;

  if (user) {
    const initials = (user.name || '?').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
    const firstName = user.name ? user.name.split(' ')[0] : 'Mi cuenta';
    const isAdmin = user.rol === 'admin' || user.rol === 'administrador';

    if (isAdmin && navMenu) {
      if (!navMenu.querySelector('a[href="./admin.html"]')) {
        const currentPage = window.location.pathname.split('/').pop();
        const adminLink = document.createElement('a');
        adminLink.href = './admin.html';
        adminLink.textContent = 'Admin';
        if (currentPage === 'admin.html') adminLink.classList.add('active');
        navMenu.appendChild(adminLink);
      }
    }

    container.innerHTML = `
      <a href="./profile.html" class="nav-user-btn">
        <div class="nav-avatar">${initials}</div>
        <span class="nav-user-name">${firstName}</span>
      </a>
      <button class="nav-logout-btn" id="navLogoutBtn" title="Cerrar sesión">
        <i class="ri-logout-box-line"></i>
      </button>
      ${isAdmin ? '' : cartHTML}`;

    document.getElementById('navLogoutBtn')?.addEventListener('click', doLogout);
  } else {
    container.innerHTML = `
      <a href="./login.html" class="btn-nav-login">
        <i class="ri-user-line"></i>
        Ingresar
      </a>
      ${cartHTML}`;
  }

  // ── Hamburger menu ──
  const header = document.querySelector('.header .container');
  if (!header) return;

  // Add hamburger button before navActions
  const hamburger = document.createElement('button');
  hamburger.className = 'nav-hamburger';
  hamburger.setAttribute('aria-label', 'Abrir menú');
  hamburger.innerHTML = '<i class="ri-menu-line"></i>';
  header.insertBefore(hamburger, container);

  // Build drawer
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  const isAdmin = user && (user.rol === 'admin' || user.rol === 'administrador');

  const links = [
    { href: './index.html',      icon: 'ri-home-4-line',        label: 'Inicio' },
    { href: './products.html',   icon: 'ri-store-2-line',       label: 'Productos' },
    { href: './categories.html', icon: 'ri-grid-line',          label: 'Categorías' },
    ...(!isAdmin ? [
      { href: './resenas.html',  icon: 'ri-star-line',          label: 'Mis reseñas' },
      { href: './pedidos.html',  icon: 'ri-shopping-bag-3-line',label: 'Mis pedidos' },
    ] : [
      { href: './admin.html',    icon: 'ri-dashboard-line',     label: 'Panel Admin' },
    ]),
  ];

  const linksHTML = links.map(l => {
    const active = currentPage === l.href.replace('./', '') ? 'active' : '';
    return `<a href="${l.href}" class="${active}"><i class="${l.icon}"></i>${l.label}</a>`;
  }).join('');

  const drawerActionsHTML = user ? `
    <a href="./profile.html" class="btn-secondary" style="height:44px;justify-content:center;text-decoration:none">
      <i class="ri-user-line"></i> Mi perfil
    </a>
    <button id="drawerLogoutBtn" style="height:44px;border-radius:var(--radius-sm);background:rgba(239,68,68,0.08);border:1px solid rgba(239,68,68,0.25);color:#ef4444;font-size:0.88rem;font-weight:600;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:.5rem;transition:var(--t);">
      <i class="ri-logout-box-line"></i> Cerrar sesión
    </button>
  ` : `
    <a href="./login.html" class="btn-primary" style="height:44px;justify-content:center;text-decoration:none">
      <i class="ri-user-line"></i> Ingresar
    </a>
  `;

  const drawer = document.createElement('div');
  drawer.className = 'nav-drawer';
  drawer.innerHTML = `
    <div class="nav-drawer-backdrop"></div>
    <div class="nav-drawer-panel">
      <div class="nav-drawer-header">
        <div class="nav-drawer-logo">Nova<span>Tech</span></div>
        <button class="nav-drawer-close" aria-label="Cerrar menú"><i class="ri-close-line"></i></button>
      </div>
      <div class="nav-drawer-links">${linksHTML}</div>
      <div class="nav-drawer-divider"></div>
      <div class="nav-drawer-actions">${drawerActionsHTML}</div>
    </div>
  `;
  document.body.appendChild(drawer);

  function openDrawer()  { drawer.classList.add('open'); document.body.style.overflow = 'hidden'; }
  function closeDrawer() { drawer.classList.remove('open'); document.body.style.overflow = ''; }

  hamburger.addEventListener('click', openDrawer);
  drawer.querySelector('.nav-drawer-backdrop').addEventListener('click', closeDrawer);
  drawer.querySelector('.nav-drawer-close').addEventListener('click', closeDrawer);
  drawer.querySelectorAll('.nav-drawer-links a').forEach(a => a.addEventListener('click', closeDrawer));

  const drawerLogout = drawer.querySelector('#drawerLogoutBtn');
  if (drawerLogout) drawerLogout.addEventListener('click', doLogout);

})();
