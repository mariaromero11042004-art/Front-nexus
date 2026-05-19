

const API_BASE = window.location.origin;

const SESSION_KEY = 'nt_session';

function getSession() {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY)); } catch { return null; }
}

function saveSession(data) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(data));
}

function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

function syncLegacySession(session) {
  if (!session) { localStorage.removeItem('nt_user'); return; }
  const u = session.usuario;
  const c = session.cliente;
  const a = session.administrador;
  const persona = c || a;
  const name = persona
    ? `${persona.nombre || ''} ${persona.apellido || ''}`.trim()
    : (u.nombre || '');
  localStorage.setItem('nt_user', JSON.stringify({
    email:   u.correo_electronico,
    name:    name,
    rol:     u.rol,
    cedula:  persona ? persona.cedula   : null,
    phone:   persona ? persona.telefono : null,
    city:    c       ? c.ciudad         : null,
    address: c       ? c.direccion      : null
  }));
}

async function apiFetch(path, options = {}) {
  const res = await fetch(API_BASE + path, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) throw { status: res.status, message: data.error || 'Error desconocido' };
  return data;
}

const Auth = {
  async login(correo_electronico, contrasena) {
    const data = await apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ correo_electronico, contrasena })
    });
    saveSession(data);
    syncLegacySession(data);
    return data;
  },

  async registro({ correo_electronico, contrasena, nombre, apellido, cedula, telefono, ciudad, direccion }) {
    const data = await apiFetch('/auth/registro', {
      method: 'POST',
      body: JSON.stringify({ correo_electronico, contrasena, nombre, apellido, cedula, telefono, ciudad, direccion })
    });
    return data;
  },

  logout() {
    clearSession();
    syncLegacySession(null);
    window.location.href = './login.html';
  },

  isLoggedIn() { return !!getSession(); },
  getUser() { const s = getSession(); return s ? s.usuario : null; },
  getCliente() { const s = getSession(); return s ? s.cliente : null; }
};

function isAdminUser() {
  try {
    const u = JSON.parse(localStorage.getItem('nt_user') || 'null');
    return u && (u.rol === 'admin' || u.rol === 'administrador');
  } catch { return false; }
}

const Productos = {
  async getAll() { return apiFetch('/productos'); },
  async getOne(codigo) { return apiFetch(`/productos/${codigo}`); }
};

const Categorias = {
  async getAll() { return apiFetch('/categorias'); }
};


// ── MongoDB: Especificaciones técnicas ──────────────────────────────────────
const Especificaciones = {
  async getByProducto(productoId) { return apiFetch(`/mongo/especificaciones/${productoId}`); },
  async guardar(data)             { return apiFetch('/mongo/especificaciones', { method: 'POST', body: JSON.stringify(data) }); },
  async actualizar(productoId, data) { return apiFetch(`/mongo/especificaciones/${productoId}`, { method: 'PUT', body: JSON.stringify(data) }); },
  async eliminar(productoId)      { return apiFetch(`/mongo/especificaciones/${productoId}`, { method: 'DELETE' }); },
};

// ── MongoDB: Reseñas ─────────────────────────────────────────────────────────
const Resenas = {
  async getByProducto(codigoProducto) { return apiFetch(`/mongo/resenas/${codigoProducto}`); },
  async getResumen(codigoProducto)    { return apiFetch(`/mongo/resenas/resumen/${codigoProducto}`); },
  async check(codigoProducto, clienteId) { return apiFetch(`/mongo/resenas/check/${codigoProducto}/${clienteId}`); },
  async crear(data)                   { return apiFetch('/mongo/resenas', { method: 'POST', body: JSON.stringify(data) }); },
  async eliminar(resenaId)            { return apiFetch(`/mongo/resenas/${resenaId}`, { method: 'DELETE' }); },
};

const Pedidos = {
  async crear(cedula_cliente, total) {
    return apiFetch('/pedidos', {
      method: 'POST',
      body: JSON.stringify({ cedula_cliente, estado_pedido: 'pendiente', total })
    });
  },
  async getPorCliente(cedula_cliente) {
    const todos = await apiFetch('/pedidos');
    return todos.filter(p => p.cedula_cliente === cedula_cliente);
  }
};

// ── MongoDB: Imágenes de productos ───────────────────────────────────────────
const Imagenes = {
  async getByProducto(codigo)    { return apiFetch(`/mongo/imagenes/${codigo}`); },
  async guardar(codigo, imagenes){ return apiFetch(`/mongo/imagenes/${codigo}`, { method: 'PUT', body: JSON.stringify({ imagenes }) }); },
  async eliminar(codigo)         { return apiFetch(`/mongo/imagenes/${codigo}`, { method: 'DELETE' }); },
};
