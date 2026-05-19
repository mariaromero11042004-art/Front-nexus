// Categories page — filter logic
// `products` array comes from app.js loaded before this script

(function () {
  const container  = document.getElementById('catProductsContainer');
  const grid       = document.getElementById('categoryGrid');
  const nameEl     = document.getElementById('activeCatName');
  const countEl    = document.getElementById('resultCount');
  const emptyEl    = document.getElementById('catEmpty');

  if (!container) return;

  // Iconos por nombre de categoría (fallback a ri-folder-line)
  const ICONS = {
    Celulares:    'ri-smartphone-line',
    Computadores: 'ri-computer-line',
    Televisores:  'ri-tv-line',
    Gaming:       'ri-gamepad-line',
    Accesorios:   'ri-headphone-line',
    Smartwatch:   'ri-watch-line',
    Tablets:      'ri-tablet-line',
    Audio:        'ri-speaker-line',
    Cámaras:      'ri-camera-line',
  };

  // Categoría activa
  let currentCat = 'all';

  function fmt(n) { return '$' + n.toLocaleString('es-CO'); }

  // ── Tiles ──────────────────────────────────────────────────────────────────

  function buildTile(catName) {
    const count = catName === 'all'
      ? products.length
      : products.filter(p => p.category === catName).length;

    const btn = document.createElement('button');
    btn.className = 'cat-tile' + (catName === currentCat ? ' active' : '');
    btn.dataset.cat = catName;

    const icon = ICONS[catName] || 'ri-folder-line';
    const label = catName === 'all' ? 'Todo' : catName;
    btn.innerHTML = `
      <div class="cat-tile-icon"><i class="${icon}"></i></div>
      <span>${label}</span>
      <small>${count} producto${count !== 1 ? 's' : ''}</small>`;

    btn.addEventListener('click', () => {
      grid.querySelectorAll('.cat-tile').forEach(t => t.classList.remove('active'));
      btn.classList.add('active');
      nameEl.textContent = catName === 'all' ? 'Todos los productos' : catName;
      renderCatProducts(catName);
      container.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    return btn;
  }

  function renderTiles(catNames) {
    // Mantiene el tile "Todo" (primer hijo) y reemplaza el resto
    const allTile = grid.querySelector('[data-cat="all"]');
    grid.innerHTML = '';

    // Tile "Todo" actualizado
    const count = products.length;
    allTile.querySelector('small').textContent = `${count} producto${count !== 1 ? 's' : ''}`;
    allTile.className = 'cat-tile' + (currentCat === 'all' ? ' active' : '');
    allTile.addEventListener('click', () => {
      grid.querySelectorAll('.cat-tile').forEach(t => t.classList.remove('active'));
      allTile.classList.add('active');
      nameEl.textContent = 'Todos los productos';
      renderCatProducts('all');
      container.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    grid.appendChild(allTile);

    catNames.forEach(name => grid.appendChild(buildTile(name)));
  }

  async function loadCategoriasFromAPI() {
    try {
      const cats = await Categorias.getAll();
      // cats puede ser [{ id_categoria, nombre_categoria }] o similar
      const names = cats.map(c => c.nombre_categoria || c.nombre || c.name).filter(Boolean);
      renderTiles(names);
    } catch (e) {
      // Fallback: extraer categorías únicas de los productos cargados
      const names = [...new Set(products.map(p => p.category).filter(Boolean))];
      renderTiles(names);
    }
  }

  // ── Products ───────────────────────────────────────────────────────────────

  function renderCatProducts(cat) {
    currentCat = cat;
    const list = cat === 'all'
      ? products
      : products.filter(p => p.category === cat);

    container.innerHTML = '';

    if (list.length === 0) {
      emptyEl.style.display = 'block';
      countEl.textContent = '0 resultados';
      return;
    }

    emptyEl.style.display = 'none';
    countEl.textContent = `${list.length} resultado${list.length !== 1 ? 's' : ''}`;

    list.forEach((product, i) => {
      const article = document.createElement('article');
      article.classList.add('product-card');
      const imgBlock = product.image
        ? `<img src="${product.image}" alt="${product.title}" loading="lazy">`
        : `<div class="product-no-image"><i class="ri-image-line"></i></div>`;
      article.innerHTML = `
        <div class="product-image" style="cursor:pointer">
          ${imgBlock}
          <div class="card-overlay-hint"><i class="ri-eye-line"></i> Ver detalle</div>
        </div>
        <div class="product-info">
          <span class="product-category">${product.category}</span>
          <h3 class="product-title">${product.title}</h3>
          <p class="product-price">${fmt(product.price)}</p>
          <div style="display:flex;gap:.5rem">
            <button class="product-btn btn-detail" data-id="${product.id}">
              <i class="ri-eye-line"></i> Ver detalle
            </button>
            <button class="product-btn btn-cart" data-id="${product.id}" style="flex:0 0 44px;padding:0;${isAdminUser() ? 'display:none' : ''}" title="Agregar al carrito">
              <i class="ri-add-line"></i>
            </button>
          </div>
        </div>
      `;

      article.querySelector('.product-image').addEventListener('click', () => openModal(product.id));
      article.querySelector('.btn-detail').addEventListener('click', () => openModal(product.id));
      if (!isAdminUser()) {
        article.querySelector('.btn-cart').addEventListener('click', (e) => {
          e.stopPropagation();
          addToCart(product.id, 1);
          const icon = e.currentTarget.querySelector('i');
          icon.className = 'ri-check-line';
          setTimeout(() => { icon.className = 'ri-add-line'; }, 1500);
        });
      }

      container.appendChild(article);
      setTimeout(() => article.classList.add('show'), i * 60);
    });
  }

  // ── Init ───────────────────────────────────────────────────────────────────

  const hash = window.location.hash.replace('#', '');
  const initialCat = hash || 'all';
  currentCat = initialCat;

  if (initialCat !== 'all') {
    nameEl.textContent = initialCat;
  }

  // Cargar tiles y productos (esperando que app.js ya llamó loadProductsFromAPI)
  loadCategoriasFromAPI().then(() => renderCatProducts(initialCat));

  // Exponer globalmente para que app.js pueda re-renderizar tras cargar la API
  window.renderCatProducts = function(cat) {
    renderCatProducts(cat);
    loadCategoriasFromAPI(); // actualiza contadores de tiles también
  };

})();

