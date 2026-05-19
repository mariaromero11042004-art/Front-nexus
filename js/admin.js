/* =============================================
   ADMIN PANEL — JavaScript
   Depends on: api.js (loaded before this file)
   ============================================= */

const API = 'http://localhost:5000';

// ── Navigation ──────────────────────────────────────────────────────────────

const sidebarItems = document.querySelectorAll('.sidebar .sidebar-item[data-section]');

sidebarItems.forEach(item => {
  item.addEventListener('click', () => navigateTo(item.dataset.section));
});

// Quick-access cards en el dashboard (fuera del sidebar)
document.querySelectorAll('.admin-main .sidebar-item[data-section]').forEach(item => {
  item.addEventListener('click', () => navigateTo(item.dataset.section));
});

function navigateTo(sec) {
  sidebarItems.forEach(i => i.classList.toggle('active', i.dataset.section === sec));
  document.querySelectorAll('.admin-section').forEach(s => s.classList.remove('visible'));
  const target = document.getElementById('sec-' + sec);
  if (target) target.classList.add('visible');

  const loaders = {
    dashboard:       loadDashboard,
    productos:       loadProductos,
    categorias:      loadCategorias,
    inventario:      loadInventario,
    pedidos:         loadPedidos,
    envios:          loadEnvios,
    pagos:           loadPagos,
    clientes:        loadClientes,
    administradores: loadAdministradores,
  };
  if (loaders[sec]) loaders[sec]();
}

// ── Utilities ────────────────────────────────────────────────────────────────

function showToast(msg, type = 'success') {
  const t    = document.getElementById('toast');
  const icon = document.getElementById('toastIcon');
  const span = document.getElementById('toastMsg');
  t.className = '';
  t.classList.add(type);
  icon.className = type === 'success' ? 'ri-checkbox-circle-line' : 'ri-error-warning-line';
  span.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3200);
}

function openModal(id)  { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }

let _confirmCb = null;
function confirmDelete(msg, cb) {
  document.getElementById('confirmMsg').textContent = msg;
  _confirmCb = cb;
  openModal('modalConfirm');
}
document.getElementById('btnConfirmDelete').addEventListener('click', () => {
  if (_confirmCb) _confirmCb();
  closeModal('modalConfirm');
});

async function apiFetch(path, opts = {}) {
  const r    = await fetch(API + path, { headers: { 'Content-Type': 'application/json' }, ...opts });
  const data = await r.json();
  if (!r.ok) throw new Error(data.error || 'Error desconocido');
  return data;
}

function filterTable(inputId, tableId) {
  const q    = document.getElementById(inputId)?.value.toLowerCase() || '';
  const rows = document.querySelectorAll(`#${tableId} tbody tr`);
  rows.forEach(row => {
    row.style.display = row.textContent.toLowerCase().includes(q) ? '' : 'none';
  });
}

// Live search
['searchProducto', 'searchPedido', 'searchCliente'].forEach(id => {
  const tableMap = {
    searchProducto: 'tableProductos',
    searchPedido:   'tablePedidos',
    searchCliente:  'tableClientes',
  };
  document.getElementById(id)?.addEventListener('input', () => filterTable(id, tableMap[id]));
});

// Close modal on backdrop click
document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', e => {
    if (e.target === overlay) overlay.classList.remove('open');
  });
});

// Scroll header shadow
window.addEventListener('scroll', () => {
  document.querySelector('.header').classList.toggle('scrolled', window.scrollY > 10);
});

// ── Dashboard ────────────────────────────────────────────────────────────────

async function loadDashboard() {
  const sets = [
    { url: '/productos',  el: 'dash-productos'  },
    { url: '/clientes',   el: 'dash-clientes'   },
    { url: '/pedidos',    el: 'dash-pedidos'    },
    { url: '/categorias', el: 'dash-categorias' },
  ];
  for (const s of sets) {
    try {
      const data = await apiFetch(s.url);
      document.getElementById(s.el).textContent = Array.isArray(data) ? data.length : '—';
    } catch {
      document.getElementById(s.el).textContent = '—';
    }
  }
}

// ── Productos ────────────────────────────────────────────────────────────────

let editingProducto = null;

document.getElementById('btnNuevoProducto').addEventListener('click', () => {
  editingProducto = null;
  document.getElementById('modalProductoTitle').textContent = 'Nuevo Producto';
  ['p_codigo', 'p_nombre', 'p_precio', 'p_descripcion'].forEach(id => document.getElementById(id).value = '');
  document.getElementById('p_codigo').disabled = false;
  document.getElementById('p_categoria').value = '';
  loadCategoriasSelect('p_categoria');
  openModal('modalProducto');
});

document.getElementById('btnGuardarProducto').addEventListener('click', async () => {
  const payload = {
    codigo:       document.getElementById('p_codigo').value.trim(),
    nombre:       document.getElementById('p_nombre').value.trim(),
    precio:       parseFloat(document.getElementById('p_precio').value) || null,
    id_categoria: document.getElementById('p_categoria').value,
    descripcion:  document.getElementById('p_descripcion').value.trim(),
  };
  if (!payload.codigo || !payload.nombre || !payload.id_categoria) {
    showToast('Completa los campos obligatorios', 'error'); return;
  }
  try {
    if (editingProducto) {
      await apiFetch(`/productos/${editingProducto}`, { method: 'PUT', body: JSON.stringify(payload) });
      showToast('Producto actualizado');
    } else {
      await apiFetch('/productos', { method: 'POST', body: JSON.stringify(payload) });
      showToast('Producto creado');
    }
    closeModal('modalProducto');
    loadProductos();
  } catch (e) { showToast(e.message, 'error'); }
});

async function loadProductos() {
  const el = document.getElementById('tableProductos');
  el.innerHTML = '<div class="empty-state"><i class="ri-loader-4-line"></i><p>Cargando…</p></div>';
  try {
    const data = await apiFetch('/productos');
    if (!data.length) { el.innerHTML = '<div class="empty-state"><i class="ri-box-3-line"></i><p>Sin productos</p></div>'; return; }
    el.innerHTML = `<table class="data-table">
      <thead><tr>
        <th>Código</th><th>Nombre</th><th>Precio</th><th>Categoría</th><th>Acciones</th>
      </tr></thead>
      <tbody>${data.map(p => `<tr>
        <td class="accent">${p.codigo}</td>
        <td class="bold">${p.nombre}</td>
        <td>${p.precio != null ? '$' + Number(p.precio).toLocaleString('es-CO') : '—'}</td>
        <td>${p.nombre_categoria || p.id_categoria || '—'}</td>
        <td><div class="row-actions">
          <div class="icon-action" onclick="editProducto('${p.codigo}')" title="Editar"><i class="ri-pencil-line"></i></div>
          <div class="icon-action" onclick="gestionarImagenes('${p.codigo}', '${(p.nombre||"").replace(/'/g,"&#39;")}')" title="Gestionar imágenes" style="color:var(--accent)"><i class="ri-image-line"></i></div>
          <div class="icon-action danger" onclick="deleteProducto('${p.codigo}')" title="Eliminar"><i class="ri-delete-bin-6-line"></i></div>
        </div></td>
      </tr>`).join('')}</tbody></table>`;
  } catch (e) { el.innerHTML = `<div class="empty-state"><i class="ri-wifi-off-line"></i><p>Error: ${e.message}</p></div>`; }
}

async function editProducto(codigo) {
  try {
    const p = await apiFetch(`/productos/${codigo}`);
    editingProducto = codigo;
    document.getElementById('modalProductoTitle').textContent = 'Editar Producto';
    document.getElementById('p_codigo').value     = p.codigo;
    document.getElementById('p_codigo').disabled  = true;
    document.getElementById('p_nombre').value     = p.nombre;
    document.getElementById('p_precio').value     = p.precio || '';
    document.getElementById('p_descripcion').value = p.descripcion || '';
    await loadCategoriasSelect('p_categoria');
    document.getElementById('p_categoria').value  = p.id_categoria || '';
    openModal('modalProducto');
  } catch (e) { showToast(e.message, 'error'); }
}

function deleteProducto(codigo) {
  confirmDelete(`¿Eliminar el producto "${codigo}"?`, async () => {
    try {
      await apiFetch(`/productos/${codigo}`, { method: 'DELETE' });
      showToast('Producto eliminado');
      loadProductos();
    } catch (e) { showToast(e.message, 'error'); }
  });
}

// ── Categorías ───────────────────────────────────────────────────────────────

let editingCategoria = null;

document.getElementById('btnNuevaCategoria').addEventListener('click', () => {
  editingCategoria = null;
  document.getElementById('modalCategoriaTitle').textContent = 'Nueva Categoría';
  document.getElementById('c_nombre').value      = '';
  document.getElementById('c_descripcion').value = '';
  openModal('modalCategoria');
});

document.getElementById('btnGuardarCategoria').addEventListener('click', async () => {
  const payload = {
    nombre_categoria: document.getElementById('c_nombre').value.trim(),
    descripcion:      document.getElementById('c_descripcion').value.trim(),
  };
  if (!payload.nombre_categoria) { showToast('El nombre es obligatorio', 'error'); return; }
  try {
    if (editingCategoria) {
      await apiFetch(`/categorias/${editingCategoria}`, { method: 'PUT', body: JSON.stringify(payload) });
      showToast('Categoría actualizada');
    } else {
      await apiFetch('/categorias', { method: 'POST', body: JSON.stringify(payload) });
      showToast('Categoría creada');
    }
    closeModal('modalCategoria');
    loadCategorias();
  } catch (e) { showToast(e.message, 'error'); }
});

async function loadCategorias() {
  const el = document.getElementById('tableCategorias');
  el.innerHTML = '<div class="empty-state"><i class="ri-loader-4-line"></i><p>Cargando…</p></div>';
  try {
    const data = await apiFetch('/categorias');
    if (!data.length) { el.innerHTML = '<div class="empty-state"><i class="ri-folder-3-line"></i><p>Sin categorías</p></div>'; return; }
    el.innerHTML = `<table class="data-table">
      <thead><tr><th>ID</th><th>Nombre</th><th>Descripción</th><th>Acciones</th></tr></thead>
      <tbody>${data.map(c => `<tr>
        <td class="accent">${c.id_categoria}</td>
        <td class="bold">${c.nombre_categoria}</td>
        <td>${c.descripcion || '—'}</td>
        <td><div class="row-actions">
          <div class="icon-action" onclick="editCategoria(${c.id_categoria})"><i class="ri-pencil-line"></i></div>
          <div class="icon-action danger" onclick="deleteCategoria(${c.id_categoria})"><i class="ri-delete-bin-6-line"></i></div>
        </div></td>
      </tr>`).join('')}</tbody></table>`;
  } catch (e) { el.innerHTML = `<div class="empty-state"><i class="ri-wifi-off-line"></i><p>Error: ${e.message}</p></div>`; }
}

async function editCategoria(id) {
  try {
    const c = await apiFetch(`/categorias/${id}`);
    editingCategoria = id;
    document.getElementById('modalCategoriaTitle').textContent = 'Editar Categoría';
    document.getElementById('c_nombre').value      = c.nombre_categoria;
    document.getElementById('c_descripcion').value = c.descripcion || '';
    openModal('modalCategoria');
  } catch (e) { showToast(e.message, 'error'); }
}

function deleteCategoria(id) {
  confirmDelete(`¿Eliminar la categoría #${id}?`, async () => {
    try {
      await apiFetch(`/categorias/${id}`, { method: 'DELETE' });
      showToast('Categoría eliminada');
      loadCategorias();
    } catch (e) { showToast(e.message, 'error'); }
  });
}

async function loadCategoriasSelect(selectId) {
  const sel = document.getElementById(selectId);
  sel.innerHTML = '<option value="">Seleccionar…</option>';
  try {
    const data = await apiFetch('/categorias');
    data.forEach(c => {
      const opt = document.createElement('option');
      opt.value       = c.id_categoria;
      opt.textContent = c.nombre_categoria;
      sel.appendChild(opt);
    });
  } catch { /* silent */ }
}

// ── Inventario ───────────────────────────────────────────────────────────────

let editingInventario = null;

document.getElementById('btnNuevoInventario').addEventListener('click', () => {
  editingInventario = null;
  document.getElementById('modalInventarioTitle').textContent = 'Agregar Stock';
  document.getElementById('inv_cantidad').value = '';
  document.getElementById('inv_producto').disabled = false;
  loadProductosSelect('inv_producto');
  openModal('modalInventario');
});

document.getElementById('btnGuardarInventario').addEventListener('click', async () => {
  const payload = {
    codigo_producto: document.getElementById('inv_producto').value,
    cantidad:        parseInt(document.getElementById('inv_cantidad').value),
  };
  if (!payload.codigo_producto || isNaN(payload.cantidad)) {
    showToast('Completa todos los campos', 'error'); return;
  }
  try {
    if (editingInventario) {
      await apiFetch(`/inventario/${editingInventario}`, { method: 'PUT', body: JSON.stringify({ cantidad: payload.cantidad }) });
      showToast('Stock actualizado');
    } else {
      await apiFetch('/inventario', { method: 'POST', body: JSON.stringify(payload) });
      showToast('Inventario creado');
    }
    closeModal('modalInventario');
    loadInventario();
  } catch (e) { showToast(e.message, 'error'); }
});

async function loadInventario() {
  const el = document.getElementById('tableInventario');
  el.innerHTML = '<div class="empty-state"><i class="ri-loader-4-line"></i><p>Cargando…</p></div>';
  try {
    const data = await apiFetch('/inventario');
    if (!data.length) { el.innerHTML = '<div class="empty-state"><i class="ri-stack-line"></i><p>Sin registros</p></div>'; return; }
    el.innerHTML = `<table class="data-table">
      <thead><tr><th>ID</th><th>Producto</th><th>Cantidad</th><th>Estado</th><th>Acciones</th></tr></thead>
      <tbody>${data.map(i => `<tr>
        <td class="accent">#${i.id_inventario}</td>
        <td class="bold">${i.codigo_producto}</td>
        <td>${i.cantidad}</td>
        <td>${i.cantidad > 0
          ? '<span class="status-pill status-activo">En stock</span>'
          : '<span class="status-pill status-inactivo">Sin stock</span>'}</td>
        <td><div class="row-actions">
          <div class="icon-action" onclick="editInventario(${i.id_inventario},'${i.codigo_producto}',${i.cantidad})"><i class="ri-pencil-line"></i></div>
          <div class="icon-action danger" onclick="deleteInventario(${i.id_inventario})"><i class="ri-delete-bin-6-line"></i></div>
        </div></td>
      </tr>`).join('')}</tbody></table>`;
  } catch (e) { el.innerHTML = `<div class="empty-state"><i class="ri-wifi-off-line"></i><p>Error: ${e.message}</p></div>`; }
}

async function editInventario(id, codigo, cantidad) {
  editingInventario = id;
  document.getElementById('modalInventarioTitle').textContent = 'Actualizar Stock';
  await loadProductosSelect('inv_producto');
  document.getElementById('inv_producto').value    = codigo;
  document.getElementById('inv_producto').disabled = true;
  document.getElementById('inv_cantidad').value    = cantidad;
  openModal('modalInventario');
}

function deleteInventario(id) {
  confirmDelete(`¿Eliminar el registro de inventario #${id}?`, async () => {
    try {
      await apiFetch(`/inventario/${id}`, { method: 'DELETE' });
      showToast('Registro eliminado');
      loadInventario();
    } catch (e) { showToast(e.message, 'error'); }
  });
}

async function loadProductosSelect(selectId) {
  const sel = document.getElementById(selectId);
  sel.innerHTML = '<option value="">Seleccionar…</option>';
  try {
    const data = await apiFetch('/productos');
    data.forEach(p => {
      const opt = document.createElement('option');
      opt.value       = p.codigo;
      opt.textContent = `${p.codigo} — ${p.nombre}`;
      sel.appendChild(opt);
    });
  } catch { /* silent */ }
}

// ── Pedidos ──────────────────────────────────────────────────────────────────

async function loadPedidos() {
  const el = document.getElementById('tablePedidos');
  el.innerHTML = '<div class="empty-state"><i class="ri-loader-4-line"></i><p>Cargando…</p></div>';
  try {
    const [data, clientes] = await Promise.all([apiFetch('/pedidos'), apiFetch('/clientes')]);
    const clienteMap = {};
    clientes.forEach(c => { clienteMap[c.cedula] = `${c.nombre} ${c.apellido}`; });

    if (!data.length) { el.innerHTML = '<div class="empty-state"><i class="ri-shopping-bag-3-line"></i><p>Sin pedidos</p></div>'; return; }
    el.innerHTML = `<table class="data-table">
      <thead><tr><th>ID</th><th>Cliente</th><th>Fecha</th><th>Estado</th><th>Total</th><th>Acciones</th></tr></thead>
      <tbody>${data.map(p => {
        const cls = p.estado_pedido === 'pendiente'  ? 'status-pendiente'
                  : p.estado_pedido === 'enviado'    ? 'status-enviado'
                  : p.estado_pedido === 'entregado'  ? 'status-entregado'
                  : 'status-pendiente';
        const nombreCliente = clienteMap[p.cedula_cliente] || p.cedula_cliente;
        const ciclo = ['pendiente','enviado','entregado'];
        const siguiente = ciclo[(ciclo.indexOf(p.estado_pedido) + 1) % ciclo.length];
        return `<tr>
          <td class="accent">#${p.id_pedido}</td>
          <td>
            <div style="font-size:.83rem;font-weight:600">${nombreCliente}</div>
            <div style="font-size:.72rem;color:var(--text-3)">${p.cedula_cliente}</div>
          </td>
          <td>${p.fecha_pedido ? new Date(p.fecha_pedido).toLocaleDateString('es-CO') : '—'}</td>
          <td><span class="status-pill ${cls}">${p.estado_pedido || '—'}</span></td>
          <td class="bold">${p.total != null ? '$' + Number(p.total).toLocaleString('es-CO') : '—'}</td>
          <td><div class="row-actions">
            <div class="icon-action" onclick="toggleEstadoPedido(${p.id_pedido},'${p.estado_pedido}')" title="Cambiar a: ${siguiente}"><i class="ri-arrow-right-circle-line"></i></div>
            <div class="icon-action danger" onclick="deletePedido(${p.id_pedido})" title="Eliminar"><i class="ri-delete-bin-6-line"></i></div>
          </div></td>
        </tr>`;
      }).join('')}</tbody></table>`;
  } catch (e) { el.innerHTML = `<div class="empty-state"><i class="ri-wifi-off-line"></i><p>Error: ${e.message}</p></div>`; }
}

async function toggleEstadoPedido(id, estadoActual) {
  const ciclo     = ['pendiente', 'enviado', 'entregado'];
  const nuevoEstado = ciclo[(ciclo.indexOf(estadoActual) + 1) % ciclo.length];
  try {
    await apiFetch(`/pedidos/${id}`, { method: 'PUT', body: JSON.stringify({ estado_pedido: nuevoEstado }) });
    showToast(`Estado → ${nuevoEstado}`);
    loadPedidos();
  } catch (e) { showToast(e.message, 'error'); }
}

function deletePedido(id) {
  confirmDelete(`¿Eliminar el pedido #${id}?`, async () => {
    try {
      await apiFetch(`/pedidos/${id}`, { method: 'DELETE' });
      showToast('Pedido eliminado');
      loadPedidos();
    } catch (e) { showToast(e.message, 'error'); }
  });
}

// ── Envíos ───────────────────────────────────────────────────────────────────

let editingEnvio = null;

function resetEnvioModal() {
  document.getElementById('e_pedido').value    = '';
  document.getElementById('e_direccion').value = '';
  document.getElementById('e_estado').value    = 'pendiente';
  document.getElementById('e_cliente_info').style.display = 'none';
  document.getElementById('e_cliente_hint').textContent   = '—';
}

async function autocompletarDireccionEnvio(idPedido) {
  if (!idPedido) return;
  try {
    // Traer el pedido para obtener la cedula del cliente
    const pedidos = await apiFetch('/pedidos');
    const pedido  = pedidos.find(p => p.id_pedido === parseInt(idPedido));
    if (!pedido) return;
    // Traer el cliente
    const cliente = await apiFetch('/clientes/' + pedido.cedula_cliente);
    if (!cliente) return;
    const nombre    = (cliente.nombre || '') + ' ' + (cliente.apellido || '');
    const direccion = cliente.direccion || '';
    const ciudad    = cliente.ciudad    || '';
    // Mostrar hint
    document.getElementById('e_cliente_hint').textContent =
      `Cliente: ${nombre.trim()} — ${ciudad ? ciudad + ', ' : ''}${direccion || 'Sin dirección registrada'}`;
    document.getElementById('e_cliente_info').style.display = 'block';
    // Autocompletar dirección solo si está vacía
    if (!document.getElementById('e_direccion').value.trim() && direccion) {
      document.getElementById('e_direccion').value = ciudad ? `${ciudad}, ${direccion}` : direccion;
    }
  } catch (e) { /* silencioso */ }
}

document.getElementById('btnNuevoEnvio').addEventListener('click', () => {
  editingEnvio = null;
  document.getElementById('modalEnvioTitle').textContent = 'Nuevo Envío';
  resetEnvioModal();
  openModal('modalEnvio');
});

// Autocompletar al escribir el ID del pedido
document.getElementById('e_pedido').addEventListener('change', function() {
  autocompletarDireccionEnvio(this.value);
});
document.getElementById('e_pedido').addEventListener('blur', function() {
  autocompletarDireccionEnvio(this.value);
});

document.getElementById('btnGuardarEnvio').addEventListener('click', async () => {
  const payload = {
    id_pedido:         parseInt(document.getElementById('e_pedido').value),
    direccion_entrega: document.getElementById('e_direccion').value.trim(),
    estado_envio:      document.getElementById('e_estado').value,
  };
  if (!payload.id_pedido || !payload.direccion_entrega) {
    showToast('Completa los campos obligatorios', 'error'); return;
  }
  try {
    if (editingEnvio) {
      await apiFetch(`/envios/${editingEnvio}`, { method: 'PUT', body: JSON.stringify(payload) });
      showToast('Envío actualizado');
    } else {
      await apiFetch('/envios', { method: 'POST', body: JSON.stringify(payload) });
      showToast('Envío creado');
    }
    closeModal('modalEnvio');
    loadEnvios();
  } catch (e) { showToast(e.message, 'error'); }
});

async function loadEnvios() {
  const el = document.getElementById('tableEnvios');
  el.innerHTML = '<div class="empty-state"><i class="ri-loader-4-line"></i><p>Cargando…</p></div>';
  try {
    const data = await apiFetch('/envios');
    if (!data.length) { el.innerHTML = '<div class="empty-state"><i class="ri-truck-line"></i><p>Sin envíos</p></div>'; return; }
    el.innerHTML = `<table class="data-table">
      <thead><tr><th>ID</th><th>Pedido</th><th>Dirección de entrega</th><th>Estado</th><th>Acciones</th></tr></thead>
      <tbody>${data.map(e => {
        const cls = e.estado_envio === 'enviado'   ? 'status-enviado'
                  : e.estado_envio === 'entregado' ? 'status-entregado'
                  : 'status-pendiente';
        return `<tr>
          <td class="accent">#${e.id_envio}</td>
          <td>#${e.id_pedido}</td>
          <td>${e.direccion_entrega || '—'}</td>
          <td><span class="status-pill ${cls}">${e.estado_envio || '—'}</span></td>
          <td><div class="row-actions">
            <div class="icon-action" onclick="editEnvio(${e.id_envio})"><i class="ri-pencil-line"></i></div>
            <div class="icon-action danger" onclick="deleteEnvio(${e.id_envio})"><i class="ri-delete-bin-6-line"></i></div>
          </div></td>
        </tr>`;
      }).join('')}</tbody></table>`;
  } catch (e) { el.innerHTML = `<div class="empty-state"><i class="ri-wifi-off-line"></i><p>Error: ${e.message}</p></div>`; }
}

async function editEnvio(id) {
  try {
    const e = await apiFetch(`/envios/${id}`);
    editingEnvio = id;
    document.getElementById('modalEnvioTitle').textContent = 'Editar Envío';
    document.getElementById('e_pedido').value    = e.id_pedido;
    document.getElementById('e_direccion').value = e.direccion_entrega || '';
    document.getElementById('e_estado').value    = e.estado_envio || 'pendiente';
    // Mostrar info del cliente asociado
    autocompletarDireccionEnvio(e.id_pedido);
    openModal('modalEnvio');
  } catch (e) { showToast(e.message, 'error'); }
}

function deleteEnvio(id) {
  confirmDelete(`¿Eliminar el envío #${id}?`, async () => {
    try {
      await apiFetch(`/envios/${id}`, { method: 'DELETE' });
      showToast('Envío eliminado');
      loadEnvios();
    } catch (e) { showToast(e.message, 'error'); }
  });
}

// ── Pagos ────────────────────────────────────────────────────────────────────

async function loadPagos() {
  const el = document.getElementById('tablePagos');
  el.innerHTML = '<div class="empty-state"><i class="ri-loader-4-line"></i><p>Cargando…</p></div>';
  try {
    const data = await apiFetch('/pagos');
    if (!data.length) { el.innerHTML = '<div class="empty-state"><i class="ri-bank-card-line"></i><p>Sin pagos</p></div>'; return; }
    el.innerHTML = `<table class="data-table">
      <thead><tr><th>ID</th><th>Pedido</th><th>Método</th><th>Monto</th><th>Fecha</th></tr></thead>
      <tbody>${data.map(p => {
        return `<tr>
          <td class="accent">#${p.id_pago}</td>
          <td>#${p.id_pedido}</td>
          <td>${p.metodo_pago || '—'}</td>
          <td class="bold">${p.monto != null ? '$' + Number(p.monto).toLocaleString('es-CO') : '—'}</td>
          <td>${p.fecha_pago ? new Date(p.fecha_pago).toLocaleDateString('es-CO') : '—'}</td>
        </tr>`;
      }).join('')}</tbody></table>`;
  } catch (e) { el.innerHTML = `<div class="empty-state"><i class="ri-wifi-off-line"></i><p>Error: ${e.message}</p></div>`; }
}

// ── Clientes ─────────────────────────────────────────────────────────────────

async function loadClientes() {
  const el = document.getElementById('tableClientes');
  el.innerHTML = '<div class="empty-state"><i class="ri-loader-4-line"></i><p>Cargando…</p></div>';
  try {
    const data = await apiFetch('/clientes');
    if (!data.length) { el.innerHTML = '<div class="empty-state"><i class="ri-user-3-line"></i><p>Sin clientes</p></div>'; return; }
    el.innerHTML = `<table class="data-table">
      <thead><tr><th>Cédula</th><th>Nombre</th><th>Correo</th><th>Ciudad</th><th>Teléfono</th><th>Acciones</th></tr></thead>
      <tbody>${data.map(c => `<tr>
        <td class="accent">${c.cedula}</td>
        <td class="bold">${c.nombre} ${c.apellido || ''}</td>
        <td>${c.correo_electronico}</td>
        <td>${c.ciudad || '—'}</td>
        <td>${c.telefono || '—'}</td>
        <td><div class="row-actions">
          <div class="icon-action danger" onclick="deleteCliente(${c.cedula})"><i class="ri-delete-bin-6-line"></i></div>
        </div></td>
      </tr>`).join('')}</tbody></table>`;
  } catch (e) { el.innerHTML = `<div class="empty-state"><i class="ri-wifi-off-line"></i><p>Error: ${e.message}</p></div>`; }
}

function deleteCliente(cedula) {
  confirmDelete(`¿Eliminar el cliente con cédula ${cedula}?`, async () => {
    try {
      await apiFetch(`/clientes/${cedula}`, { method: 'DELETE' });
      showToast('Cliente eliminado');
      loadClientes();
    } catch (e) { showToast(e.message, 'error'); }
  });
}

// ── Administradores ──────────────────────────────────────────────────────────

let editingAdmin = null;

document.getElementById('btnNuevoAdmin').addEventListener('click', () => {
  editingAdmin = null;
  document.getElementById('modalAdminTitle').textContent = 'Nuevo Administrador';
  ['a_cedula', 'a_correo', 'a_nombre', 'a_apellido', 'a_telefono'].forEach(id => document.getElementById(id).value = '');
  document.getElementById('a_cedula').disabled = false;
  document.getElementById('a_estado').value    = 'activo';
  openModal('modalAdmin');
});

document.getElementById('btnGuardarAdmin').addEventListener('click', async () => {
  const payload = {
    cedula:              parseInt(document.getElementById('a_cedula').value),
    correo_electronico:  document.getElementById('a_correo').value.trim(),
    nombre:              document.getElementById('a_nombre').value.trim(),
    apellido:            document.getElementById('a_apellido').value.trim(),
    telefono:            document.getElementById('a_telefono').value.trim(),
    estado:              document.getElementById('a_estado').value,
  };
  if (!payload.cedula || !payload.correo_electronico || !payload.nombre) {
    showToast('Completa los campos obligatorios', 'error'); return;
  }
  try {
    if (editingAdmin) {
      await apiFetch(`/administradores/${editingAdmin}`, { method: 'PUT', body: JSON.stringify(payload) });
      showToast('Administrador actualizado');
    } else {
      await apiFetch('/administradores', { method: 'POST', body: JSON.stringify(payload) });
      showToast('Administrador creado');
    }
    closeModal('modalAdmin');
    loadAdministradores();
  } catch (e) { showToast(e.message, 'error'); }
});

async function loadAdministradores() {
  const el = document.getElementById('tableAdministradores');
  el.innerHTML = '<div class="empty-state"><i class="ri-loader-4-line"></i><p>Cargando…</p></div>';
  try {
    const data = await apiFetch('/administradores');
    if (!data.length) { el.innerHTML = '<div class="empty-state"><i class="ri-shield-user-line"></i><p>Sin administradores</p></div>'; return; }
    el.innerHTML = `<table class="data-table">
      <thead><tr><th>Cédula</th><th>Nombre</th><th>Correo</th><th>Teléfono</th><th>Estado</th><th>Acciones</th></tr></thead>
      <tbody>${data.map(a => `<tr>
        <td class="accent">${a.cedula}</td>
        <td class="bold">${a.nombre} ${a.apellido || ''}</td>
        <td>${a.correo_electronico}</td>
        <td>${a.telefono || '—'}</td>
        <td><span class="status-pill ${a.estado === 'activo' ? 'status-activo' : 'status-inactivo'}">${a.estado || '—'}</span></td>
        <td><div class="row-actions">
          <div class="icon-action" onclick="editAdmin(${a.cedula})"><i class="ri-pencil-line"></i></div>
          <div class="icon-action danger" onclick="deleteAdmin(${a.cedula})"><i class="ri-delete-bin-6-line"></i></div>
        </div></td>
      </tr>`).join('')}</tbody></table>`;
  } catch (e) { el.innerHTML = `<div class="empty-state"><i class="ri-wifi-off-line"></i><p>Error: ${e.message}</p></div>`; }
}

async function editAdmin(cedula) {
  try {
    const a = await apiFetch(`/administradores/${cedula}`);
    editingAdmin = cedula;
    document.getElementById('modalAdminTitle').textContent = 'Editar Administrador';
    document.getElementById('a_cedula').value    = a.cedula;
    document.getElementById('a_cedula').disabled = true;
    document.getElementById('a_correo').value    = a.correo_electronico;
    document.getElementById('a_nombre').value    = a.nombre || '';
    document.getElementById('a_apellido').value  = a.apellido || '';
    document.getElementById('a_telefono').value  = a.telefono || '';
    document.getElementById('a_estado').value    = a.estado || 'activo';
    openModal('modalAdmin');
  } catch (e) { showToast(e.message, 'error'); }
}

function deleteAdmin(cedula) {
  confirmDelete(`¿Eliminar el administrador con cédula ${cedula}?`, async () => {
    try {
      await apiFetch(`/administradores/${cedula}`, { method: 'DELETE' });
      showToast('Administrador eliminado');
      loadAdministradores();
    } catch (e) { showToast(e.message, 'error'); }
  });
}

// ── Init ─────────────────────────────────────────────────────────────────────
loadDashboard();

// ── Gestión de Imágenes de Productos (MongoDB) ────────────────────────────────

let _imgCodigo = null;
let _imgLista  = [];

async function gestionarImagenes(codigo, nombre) {
  _imgCodigo = codigo;
  _imgLista  = [];
  document.getElementById('imgModalTitle').textContent = `Imágenes — ${nombre}`;
  document.getElementById('imgUrl').value = '';
  document.getElementById('imgAlt').value = '';
  renderImgLista([]);
  openModal('modalImagenes');

  try {
    const data = await apiFetch(`/mongo/imagenes/${codigo}`);
    _imgLista = data.imagenes || [];
    renderImgLista(_imgLista);
  } catch(e) {
    showToast('Error cargando imágenes: ' + e.message, 'error');
  }
}

function renderImgLista(imgs) {
  const el = document.getElementById('imgLista');
  if (!imgs.length) {
    el.innerHTML = '<p style="color:var(--text-3);font-size:0.82rem;text-align:center;padding:1.2rem 0">Sin imágenes — agrega una URL arriba</p>';
    return;
  }
  el.innerHTML = imgs.map((img, i) => `
    <div class="img-item" id="imgItem_${i}">
      <img src="${img.url}" alt="${img.alt || ''}" onerror="this.style.display='none'">
      <div class="img-item-info">
        <span class="img-item-url" title="${img.url}">${img.url}</span>
        ${img.alt ? `<span class="img-item-alt">${img.alt}</span>` : ''}
        ${img.principal ? '<span class="img-item-badge">Principal</span>' : ''}
      </div>
      <div class="img-item-actions">
        ${!img.principal ? `<button onclick="setImgPrincipal(${i})" title="Marcar como principal"><i class="ri-star-line"></i></button>` : '<i class="ri-star-fill" style="color:#fbbf24;font-size:1rem;"></i>'}
        <button class="danger" onclick="removeImg(${i})" title="Eliminar"><i class="ri-delete-bin-6-line"></i></button>
      </div>
    </div>
  `).join('');
}

function addImgFromInput() {
  const url = document.getElementById('imgUrl').value.trim();
  const alt = document.getElementById('imgAlt').value.trim();
  if (!url) return showToast('Ingresa una URL de imagen', 'error');

  const esPrimera = _imgLista.length === 0;
  _imgLista.push({ url, alt, principal: esPrimera, orden: _imgLista.length });
  document.getElementById('imgUrl').value = '';
  document.getElementById('imgAlt').value = '';
  renderImgLista(_imgLista);
}

function removeImg(i) {
  const eraPrincipal = _imgLista[i].principal;
  _imgLista.splice(i, 1);
  if (eraPrincipal && _imgLista.length > 0) _imgLista[0].principal = true;
  renderImgLista(_imgLista);
}

function setImgPrincipal(i) {
  _imgLista.forEach((img, idx) => img.principal = idx === i);
  renderImgLista(_imgLista);
}

async function guardarImagenes() {
  try {
    await apiFetch(`/mongo/imagenes/${_imgCodigo}`, {
      method: 'PUT',
      body: JSON.stringify({ imagenes: _imgLista })
    });
    showToast('Imágenes guardadas correctamente');
    closeModal('modalImagenes');
  } catch(e) {
    showToast('Error guardando imágenes: ' + e.message, 'error');
  }
}
