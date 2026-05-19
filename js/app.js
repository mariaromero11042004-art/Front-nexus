

let products = [];  

async function loadProductsFromAPI() {
  try {
    const data = await Productos.getAll();

    // Mapeo base sin imagen (se enriquece luego con MongoDB)
    products = data.map(function(p, i) {
      return {
        id: i + 1,
        codigo: p.codigo,
        title: p.nombre,
        category: p.nombre_categoria || 'Sin categoría',
        price: p.precio || 0,
        stock: p.stock || 0,
        description: p.descripcion || '',
        specs: [],
        image: null   // se llenará con MongoDB o quedará null (sin imagen)
      };
    });

    // Renderizado inicial sin imágenes
    if (document.getElementById('productsContainer')) renderProducts(products);
    if (document.getElementById('catProductsContainer') && typeof window.renderCatProducts === 'function') {
      const activeTile = document.querySelector('.cat-tile.active');
      const activeCat = activeTile ? (activeTile.dataset.cat || 'all') : 'all';
      window.renderCatProducts(activeCat);
    }
    updateCartBadge();

    // Cargar imágenes de MongoDB en paralelo y re-renderizar
    await enrichProductImages();

    if (document.getElementById('productsContainer')) renderProducts(products);
    if (document.getElementById('catProductsContainer') && typeof window.renderCatProducts === 'function') {
      const activeTile = document.querySelector('.cat-tile.active');
      const activeCat = activeTile ? (activeTile.dataset.cat || 'all') : 'all';
      window.renderCatProducts(activeCat);
    }

  } catch (e) {
    console.warn('[NovaTech] API no disponible — usando catálogo local:', e.message);
  }
}

// Enriquece el array global `products` con la imagen principal de MongoDB.
// Si un producto no tiene imagen registrada, deja image = null.
async function enrichProductImages() {
  try {
    const requests = products.map(function(p) {
      return Imagenes.getByProducto(p.codigo)
        .then(function(data) {
          const imgs = data.imagenes || [];
          const principal = imgs.find(function(i) { return i.principal; }) || imgs[0] || null;
          p.image = principal ? principal.url : null;
        })
        .catch(function() {
          p.image = null;
        });
    });
    await Promise.all(requests);
  } catch(e) {
    console.warn('[NovaTech] No se pudieron cargar imágenes de MongoDB:', e.message);
  }
}

const FALLBACK_PRODUCTS = [
  {
    id: 1,
    codigo: "CEL-001",
    title: "iPhone 15 Pro Max",
    category: "Celulares",
    price: 5499000,
    stock: 12,
    description: "El iPhone 15 Pro Max redefine lo que un smartphone puede lograr. Con chip A17 Pro de 3 nm, sistema de cámara profesional de 48 MP con zoom óptico 5×, pantalla Super Retina XDR de 6.7\" con ProMotion a 120Hz y titanio de grado aeroespacial en su estructura. Batería de hasta 29 horas de reproducción de video.",
    specs: ["Chip A17 Pro (3nm)", "Pantalla 6.7\" 120Hz OLED", "Cámara 48MP + Teleobjetivo 5×", "Titanio grado aeroespacial", "USB-C con USB 3"],
    image: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?q=80&w=1200&auto=format&fit=crop"
  },
  {
    id: 2,
    codigo: "GAM-001",
    title: "PlayStation 5",
    category: "Gaming",
    price: 2999000,
    stock: 7,
    description: "La PlayStation 5 lleva el gaming a otra dimensión. Con SSD ultra-rápido que elimina los tiempos de carga, CPU AMD Zen 2 de 8 núcleos, GPU RDNA 2 capaz de ray tracing en tiempo real y el innovador DualSense con retroalimentación háptica adaptativa. Compatible con resolución 4K a 120fps.",
    specs: ["CPU AMD Zen 2 — 3.5GHz", "GPU AMD RDNA 2 — 10.3 TFLOPS", "SSD 825 GB ultra-rápido", "Ray Tracing en tiempo real", "4K / 120fps"],
    image: "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?q=80&w=1200&auto=format&fit=crop"
  },
  {
    id: 3,
    codigo: "COM-001",
    title: "MacBook Pro M3",
    category: "Computadores",
    price: 9999000,
    stock: 5,
    description: "El MacBook Pro con chip M3 es la computadora portátil más potente jamás creada. Motor de neurales de 16 núcleos, GPU de hasta 18 núcleos, pantalla Liquid Retina XDR de 14\" con ProMotion y hasta 22 horas de batería. Ideal para desarrollo, diseño y edición de video profesional.",
    specs: ["Chip Apple M3 (3nm)", "Pantalla 14\" Liquid Retina XDR", "Hasta 24GB RAM unificada", "SSD hasta 2TB", "Hasta 22h de batería"],
    image: "https://images.unsplash.com/photo-1517336714739-489689fd1ca8?q=80&w=1200&auto=format&fit=crop"
  },
  {
    id: 4,
    codigo: "TV-001",
    title: "Samsung Neo QLED 4K",
    category: "Televisores",
    price: 6299000,
    stock: 3,
    description: "El Samsung Neo QLED utiliza tecnología Quantum Mini LED con procesador Neo Quantum AI 4K para escalar cualquier contenido a resolución cinematográfica. Pantalla de 65\" con contraste infinito, Dolby Atmos, y modo Gaming a 144Hz con VRR. La experiencia de cine en casa.",
    specs: ["Pantalla 65\" Neo QLED 4K", "Quantum Mini LED", "144Hz con VRR y AMD FreeSync", "Dolby Atmos / Object Tracking Sound", "Procesador Neo Quantum AI"],
    image: "https://images.unsplash.com/photo-1593784991095-a205069470b6?q=80&w=1200&auto=format&fit=crop"
  },
  {
    id: 5,
    codigo: "ACC-001",
    title: "AirPods Pro 2",
    category: "Accesorios",
    price: 1299000,
    stock: 20,
    description: "Los AirPods Pro de segunda generación ofrecen cancelación activa de ruido hasta 2× más potente que la generación anterior, chip H2 para audio computacional, audio espacial personalizado con seguimiento dinámico de cabeza y hasta 30 horas de batería total con el estuche MagSafe.",
    specs: ["Chip Apple H2", "Cancelación de ruido ANC 2×", "Audio espacial personalizado", "Hasta 6h + 24h con estuche", "Resistencia IPX4"],
    image: "https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?q=80&w=1200&auto=format&fit=crop"
  },
  {
    id: 6,
    codigo: "GAM-002",
    title: "Xbox Series X",
    category: "Gaming",
    price: 2799000,
    stock: 9,
    description: "La consola más potente de Microsoft. Con 12 teraflops de potencia gráfica, SSD NVMe de 1TB con Xbox Velocity Architecture, retrocompatibilidad total con más de 4 generaciones de juegos y Quick Resume para reanudar múltiples juegos en segundos. Gaming 4K a 120fps nativo.",
    specs: ["CPU AMD Zen 2 — 3.8GHz", "GPU 12 TFLOPS RDNA 2", "SSD NVMe 1TB", "4K / 120fps nativo", "Quick Resume multijuego"],
    image: "https://images.unsplash.com/photo-1621259182978-fbf93132d53d?q=80&w=1200&auto=format&fit=crop"
  },
  {
    id: 7,
    codigo: "CEL-002",
    title: "Samsung Galaxy S24 Ultra",
    category: "Celulares",
    price: 4899000,
    stock: 8,
    description: "El Galaxy S24 Ultra integra inteligencia artificial en cada función. Cámara de 200MP con zoom óptico 10×, S Pen integrado, pantalla Dynamic AMOLED 2X de 6.8\" con 2600 nits de brillo, y el chip Snapdragon 8 Gen 3 más potente del mercado Android.",
    specs: ["Snapdragon 8 Gen 3", "Pantalla 6.8\" AMOLED 120Hz", "Cámara 200MP + Zoom 10×", "S Pen integrado", "Batería 5000mAh"],
    image: "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?q=80&w=1200&auto=format&fit=crop"
  },
  {
    id: 8,
    codigo: "ACC-002",
    title: "Apple Watch Ultra 2",
    category: "Accesorios",
    price: 3299000,
    stock: 6,
    description: "Apple Watch Ultra 2 es el reloj más resistente y preciso jamás creado por Apple. Caja de titanio de 49mm, pantalla más brillante con 3000 nits, GPS de doble frecuencia L1 y L5, resistencia al agua hasta 100m y hasta 60 horas de batería en modo de bajo consumo.",
    specs: ["Caja titanio 49mm", "Pantalla 3000 nits", "GPS doble frecuencia L1+L5", "Resistencia al agua 100m", "Hasta 60h batería"],
    image: "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?q=80&w=1200&auto=format&fit=crop"
  }
];

products = FALLBACK_PRODUCTS.slice();

const CART_KEY = "novatech_cart";

function getCart() {
  try { return JSON.parse(sessionStorage.getItem(CART_KEY)) || []; }
  catch { return []; }
}

function saveCart(cart) {
  sessionStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartBadge();
}

function addToCart(productId, qty) {
  qty = qty || 1;
  const cart = getCart();
  const existing = cart.find(function(i){ return i.id === productId; });
  if (existing) {
    existing.cantidad = Math.min(existing.cantidad + qty, 99);
  } else {
    const p = products.find(function(p){ return p.id === productId; });
    if (!p) return;
    cart.push({ id: p.id, cantidad: qty });
  }
  saveCart(cart);
  showCartToast(productId);
}

function updateCartBadge() {
  const cart = getCart();
  const total = cart.reduce(function(s,i){ return s + i.cantidad; }, 0);
  document.querySelectorAll(".cart-badge").forEach(function(b) {
    b.textContent = total;
    b.style.display = total === 0 ? "none" : "grid";
  });
}

function showCartToast(productId) {
  const p = products.find(function(p){ return p.id === productId; });
  if (!p) return;
  let toast = document.getElementById("globalToast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "globalToast";
    toast.style.cssText = [
      "position:fixed","bottom:2rem","left:50%",
      "transform:translateX(-50%) translateY(80px)",
      "background:var(--bg-2)","border:1px solid var(--border-light)",
      "border-radius:var(--radius-sm)","padding:.9rem 1.6rem",
      "display:flex","align-items:center","gap:.8rem",
      "font-size:.88rem","font-weight:500","color:var(--text-1)",
      "box-shadow:var(--shadow-lg)","z-index:9999",
      "transition:transform .4s var(--ease), opacity .4s var(--ease)",
      "opacity:0","pointer-events:none","white-space:nowrap"
    ].join(";");
    document.body.appendChild(toast);
  }
  toast.innerHTML = '<i class="ri-shopping-cart-2-line" style="color:var(--accent);font-size:1.1rem"></i>'
    + '<span><strong>' + p.title + '</strong> agregado al carrito</span>'
    + '<a href="./cart.html" style="color:var(--accent);font-weight:700;font-size:.82rem;margin-left:.4rem">Ver carrito &rarr;</a>';
  toast.style.transform = "translateX(-50%) translateY(0)";
  toast.style.opacity   = "1";
  clearTimeout(toast._t);
  toast._t = setTimeout(function() {
    toast.style.transform = "translateX(-50%) translateY(80px)";
    toast.style.opacity   = "0";
  }, 3000);
}

function buildModal() {
  if (document.getElementById("productModal")) return;

  const style = document.createElement("style");
  style.textContent = `
    .modal-backdrop {
      position:fixed; inset:0; background:rgba(5,8,18,.82);
      backdrop-filter:blur(12px); z-index:2000;
      display:flex; align-items:center; justify-content:center;
      padding:1.5rem;
      opacity:0; pointer-events:none;
      transition:opacity .3s var(--ease);
    }
    .modal-backdrop.open { opacity:1; pointer-events:all; }
    .modal-box {
      background:var(--bg-2); border:1px solid var(--border-light);
      border-radius:var(--radius-xl); overflow:hidden;
      width:100%; max-width:860px; max-height:90vh;
      display:grid; grid-template-columns:1fr 1fr;
      transform:translateY(28px) scale(.97);
      transition:transform .35s var(--ease);
      position:relative;
    }
    .modal-backdrop.open .modal-box { transform:translateY(0) scale(1); }
    @media(max-width:680px){
      .modal-box { grid-template-columns:1fr; max-height:92vh; overflow-y:auto; }
    }
    .modal-img { position:relative; overflow:hidden; min-height:320px; background:var(--bg-3); }
    .modal-img img { width:100%; height:100%; object-fit:cover; }
    .modal-img .modal-badge {
      position:absolute; top:1.2rem; left:1.2rem;
      font-family:'Space Mono',monospace; font-size:.62rem;
      letter-spacing:.14em; text-transform:uppercase;
      color:var(--bg); background:var(--accent);
      padding:.3rem .8rem; border-radius:999px; font-weight:700;
    }
    .modal-body {
      padding:2.2rem; overflow-y:auto; display:flex;
      flex-direction:column; gap:1.2rem;
    }
    .modal-cat { font-family:'Space Mono',monospace; font-size:.62rem; letter-spacing:.14em; text-transform:uppercase; color:var(--accent); }
    .modal-title { font-family:'Syne',sans-serif; font-size:1.55rem; font-weight:800; letter-spacing:-.03em; line-height:1.1; }
    .modal-code { font-family:'Space Mono',monospace; font-size:.68rem; color:var(--text-3); letter-spacing:.1em; margin-top:.3rem; }
    .modal-price { font-family:'Space Mono',monospace; font-size:1.55rem; font-weight:700; color:var(--text-1); }
    .modal-desc { font-size:.88rem; color:var(--text-2); line-height:1.7; }
    .modal-specs { display:flex; flex-direction:column; gap:.45rem; }
    .modal-specs-label { font-family:'Space Mono',monospace; font-size:.62rem; letter-spacing:.14em; text-transform:uppercase; color:var(--text-3); margin-bottom:.2rem; }
    .spec-item { display:flex; align-items:center; gap:.6rem; font-size:.82rem; color:var(--text-2); }
    .spec-item::before { content:''; width:5px; height:5px; border-radius:50%; background:var(--accent); flex-shrink:0; }
    .modal-stock { font-size:.8rem; color:var(--text-3); font-family:'Space Mono',monospace; letter-spacing:.05em; }
    .modal-stock span { color:#4ade80; }
    .modal-actions { display:flex; gap:.7rem; margin-top:auto; padding-top:.5rem; }
    .modal-add-btn {
      flex:1; height:50px; border-radius:var(--radius-sm);
      background:var(--accent); color:var(--bg);
      font-size:.88rem; font-weight:700; letter-spacing:.01em;
      display:flex; align-items:center; justify-content:center;
      gap:.5rem; cursor:pointer; border:none; transition:var(--t);
    }
    .modal-add-btn:hover { opacity:.88; transform:translateY(-2px); box-shadow:0 8px 28px rgba(0,229,255,.2); }
    .modal-wish-btn {
      width:50px; height:50px; border-radius:var(--radius-sm);
      background:var(--glass); border:1px solid var(--border-light);
      color:var(--text-2); font-size:1.1rem;
      display:grid; place-items:center; cursor:pointer; transition:var(--t);
    }
    .modal-wish-btn:hover { color:#ff3c5a; border-color:rgba(255,60,90,.3); background:rgba(255,60,90,.08); }
    .modal-close {
      position:absolute; top:1rem; right:1rem;
      width:36px; height:36px; border-radius:50%;
      background:rgba(0,0,0,.5); border:1px solid var(--border);
      color:var(--text-1); font-size:1rem;
      display:grid; place-items:center; cursor:pointer; z-index:10; transition:var(--t);
    }
    .modal-close:hover { background:rgba(255,255,255,.15); }

    /* ── Reseñas en el modal ── */
    .modal-resenas-section {
      border-top:1px solid var(--border); padding-top:1.4rem;
      display:flex; flex-direction:column; gap:1rem;
    }
    .modal-resenas-header {
      display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:.5rem;
    }
    .modal-resenas-label {
      font-family:'Space Mono',monospace; font-size:.62rem;
      letter-spacing:.14em; text-transform:uppercase; color:var(--text-3);
    }
    .modal-resenas-avg {
      display:flex; align-items:center; gap:.5rem;
    }
    .modal-avg-score {
      font-family:'Syne',sans-serif; font-size:1.4rem; font-weight:800; color:var(--text-1);
    }
    .modal-avg-stars { color:#facc15; font-size:1rem; letter-spacing:.05em; }
    .modal-avg-count { font-size:.75rem; color:var(--text-3); }
    .modal-resena-list { display:flex; flex-direction:column; gap:.85rem; }
    .modal-resena-item {
      background:var(--bg-3); border:1px solid var(--border);
      border-radius:var(--radius-sm); padding:.9rem 1.1rem;
      display:flex; flex-direction:column; gap:.35rem;
    }
    .modal-resena-top {
      display:flex; align-items:center; justify-content:space-between; gap:.5rem;
    }
    .modal-resena-stars { color:#facc15; font-size:.85rem; }
    .modal-resena-date { font-size:.68rem; color:var(--text-3); font-family:'Space Mono',monospace; }
    .modal-resena-titulo { font-size:.88rem; font-weight:600; color:var(--text-1); }
    .modal-resena-body { font-size:.82rem; color:var(--text-2); line-height:1.6; }
    .modal-resenas-empty { font-size:.82rem; color:var(--text-3); text-align:center; padding:.8rem 0; }
    .modal-resenas-loading { font-size:.82rem; color:var(--text-3); text-align:center; padding:.5rem 0; }
  `;
  document.head.appendChild(style);

  const backdrop = document.createElement("div");
  backdrop.id = "productModal";
  backdrop.className = "modal-backdrop";
  backdrop.innerHTML = `
    <div class="modal-box" id="modalBox">
      <button class="modal-close" id="modalClose"><i class="ri-close-line"></i></button>
      <div class="modal-img">
        <img id="modalImg" src="" alt="">
        <div id="modalNoImg" style="display:none;width:100%;height:100%;min-height:320px;background:var(--bg-3);display:none;align-items:center;justify-content:center;flex-direction:column;gap:.8rem;color:var(--text-3);"><i class="ri-image-off-line" style="font-size:3rem"></i><span style="font-size:.8rem;font-family:'Space Mono',monospace">Sin imagen</span></div>
        <span class="modal-badge" id="modalCatBadge"></span>
      </div>
      <div class="modal-body">
        <div class="modal-cat" id="modalCat"></div>
        <div>
          <h2 class="modal-title" id="modalTitle"></h2>
          <div class="modal-code" id="modalCode"></div>
        </div>
        <div class="modal-price" id="modalPrice"></div>
        <p class="modal-desc" id="modalDesc"></p>
        <div class="modal-specs">
          <div class="modal-specs-label">Especificaciones</div>
          <div id="modalSpecs"></div>
        </div>
        <div class="modal-stock" id="modalStock"></div>
        <div class="modal-actions">
          <button class="modal-add-btn" id="modalAddBtn">
            <i class="ri-add-line"></i>
            Agregar al carrito
          </button>
        </div>
        <div class="modal-resenas-section" id="modalResenasSection">
          <div class="modal-resenas-header">
            <span class="modal-resenas-label"><i class="ri-star-line"></i> Reseñas</span>
            <div class="modal-resenas-avg" id="modalResenasAvg"></div>
          </div>
          <div class="modal-resena-list" id="modalResenasList">
            <div class="modal-resenas-loading"><i class="ri-loader-4-line"></i> Cargando reseñas…</div>
          </div>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(backdrop);

  if (isAdminUser()) {
    document.getElementById("modalAddBtn").style.display = "none";
  }

  document.getElementById("modalClose").addEventListener("click", closeModal);
  backdrop.addEventListener("click", function(e) { if (e.target === backdrop) closeModal(); });
  document.addEventListener("keydown", function(e) { if (e.key === "Escape") closeModal(); });
}

function openModal(productId) {
  const p = products.find(function(p){ return p.id === productId; });
  if (!p) return;
  buildModal();

  const modalImgEl = document.getElementById("modalImg");
  const modalNoImgEl = document.getElementById("modalNoImg");
  if (p.image) {
    modalImgEl.src = p.image;
    modalImgEl.alt = p.title;
    modalImgEl.style.display = "";
    if (modalNoImgEl) modalNoImgEl.style.display = "none";
  } else {
    modalImgEl.src = "";
    modalImgEl.style.display = "none";
    if (modalNoImgEl) modalNoImgEl.style.display = "";
  }
  document.getElementById("modalCatBadge").textContent = p.category;
  document.getElementById("modalCat").textContent      = p.category;
  document.getElementById("modalTitle").textContent    = p.title;
  document.getElementById("modalCode").textContent     = "COD: " + p.codigo;
  document.getElementById("modalPrice").textContent    = "$" + p.price.toLocaleString("es-CO");
  document.getElementById("modalDesc").textContent     = p.description;
  document.getElementById("modalStock").innerHTML      = "Stock disponible: <span>" + p.stock + " unidades</span>";

  const specsEl = document.getElementById("modalSpecs");
  specsEl.innerHTML = p.specs.map(function(s){ return '<div class="spec-item">' + s + '</div>'; }).join("");

  document.getElementById("modalAddBtn").onclick = function() { addToCart(p.id, 1); };

  document.getElementById("productModal").classList.add("open");
  document.body.style.overflow = "hidden";

  // Cargar reseñas del producto
  loadModalResenas(p.codigo);
}

function starsHtml(cal) {
  var s = "";
  for (var i = 1; i <= 5; i++) s += i <= cal ? "★" : "☆";
  return s;
}

function fmtDate(iso) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("es-CO", { day:"2-digit", month:"short", year:"numeric" });
}

async function loadModalResenas(codigoProducto) {
  var listEl = document.getElementById("modalResenasList");
  var avgEl  = document.getElementById("modalResenasAvg");
  if (!listEl) return;
  listEl.innerHTML = '<div class="modal-resenas-loading"><i class="ri-loader-4-line"></i> Cargando…</div>';
  avgEl.innerHTML  = "";
  try {
    var resenas = await Resenas.getByProducto(codigoProducto);
    if (!resenas || !resenas.length) {
      listEl.innerHTML = '<div class="modal-resenas-empty">Aún no hay reseñas para este producto.</div>';
      return;
    }
    var total = resenas.length;
    var prom  = resenas.reduce(function(a, r){ return a + r.calificacion; }, 0) / total;
    avgEl.innerHTML =
      '<span class="modal-avg-score">' + prom.toFixed(1) + '</span>' +
      '<span class="modal-avg-stars">' + starsHtml(Math.round(prom)) + '</span>' +
      '<span class="modal-avg-count">(' + total + ' reseña' + (total !== 1 ? 's' : '') + ')</span>';

    listEl.innerHTML = resenas.map(function(r) {
      return '<div class="modal-resena-item">' +
        '<div class="modal-resena-top">' +
          '<span class="modal-resena-stars">' + starsHtml(r.calificacion) + '</span>' +
          '<span class="modal-resena-date">' + fmtDate(r.creadoEn) + '</span>' +
        '</div>' +
        (r.titulo ? '<div class="modal-resena-titulo">' + r.titulo + '</div>' : '') +
        '<div class="modal-resena-body">' + r.comentario + '</div>' +
      '</div>';
    }).join("");
  } catch(e) {
    listEl.innerHTML = '<div class="modal-resenas-empty">No se pudieron cargar las reseñas.</div>';
  }
}

function closeModal() {
  const modal = document.getElementById("productModal");
  if (modal) { modal.classList.remove("open"); document.body.style.overflow = ""; }
}

const productsContainer = document.getElementById("productsContainer");

function fmt(n) { return "$" + n.toLocaleString("es-CO"); }

(function() {
  const s = document.createElement("style");
  s.textContent = `
    .product-image { position:relative; cursor:pointer; }
    .card-overlay-hint {
      position:absolute; inset:0; background:rgba(0,0,0,.45);
      display:flex; align-items:center; justify-content:center;
      gap:.4rem; color:var(--text-1); font-size:.82rem; font-weight:600;
      opacity:0; transition:opacity .25s var(--ease); letter-spacing:.04em;
    }
    .product-image:hover .card-overlay-hint { opacity:1; }
    .product-no-image {
      width:100%; aspect-ratio:4/3;
      background:var(--bg-3);
      display:flex; align-items:center; justify-content:center;
      color:var(--text-3); font-size:2.5rem;
      border-bottom:1px solid var(--border);
    }
    .product-btn {
      flex:1; height:44px; border-radius:var(--radius-sm);
      background:var(--glass); border:1px solid var(--border-light);
      color:var(--text-1); font-size:.82rem; font-weight:600;
      display:flex; align-items:center; justify-content:center;
      gap:.4rem; transition:var(--t); cursor:pointer;
    }
    .product-btn:hover { background:var(--accent); color:var(--bg); border-color:var(--accent); }
    .btn-nav-login {
      height:38px; padding:0 1.1rem; border-radius:var(--radius-sm);
      background:var(--glass); border:1px solid var(--border-light);
      color:var(--text-1); font-size:.82rem; font-weight:600;
      display:inline-flex; align-items:center; gap:.4rem; transition:var(--t);
    }
    .btn-nav-login:hover { background:var(--glass-hover); }
  `;
  document.head.appendChild(s);
})();

function createCard(product) {
  const article = document.createElement("article");
  article.classList.add("product-card");
  article.dataset.id = product.id;
  const imgHtml = product.image
    ? '<img src="' + product.image + '" alt="' + product.title + '" loading="lazy">'
    : '<div class="product-no-image"><i class="ri-image-line"></i></div>';
  article.innerHTML =
    '<div class="product-image">'
    +  imgHtml
    +  '<div class="card-overlay-hint"><i class="ri-eye-line"></i> Ver detalle</div>'
    + '</div>'
    + '<div class="product-info">'
    +  '<span class="product-category">' + product.category + '</span>'
    +  '<h3 class="product-title">' + product.title + '</h3>'
    +  '<p class="product-price">' + fmt(product.price) + '</p>'
    +  '<div style="display:flex;gap:.5rem">'
    +    '<button class="product-btn btn-detail" data-id="' + product.id + '">'
    +      '<i class="ri-eye-line"></i> Ver detalle'
    +    '</button>'
    +    '<button class="product-btn btn-cart" data-id="' + product.id + '" style="flex:0 0 44px;padding:0;' + (isAdminUser() ? 'display:none' : '') + '" title="Agregar al carrito">'
    +      '<i class="ri-add-line"></i>'
    +    '</button>'
    +  '</div>'
    + '</div>';

  article.querySelector(".product-image").addEventListener("click", function() { openModal(product.id); });
  article.querySelector(".btn-detail").addEventListener("click", function() { openModal(product.id); });
  if (!isAdminUser()) {
    article.querySelector(".btn-cart").addEventListener("click", function(e) {
      e.stopPropagation();
      addToCart(product.id, 1);
      const icon = e.currentTarget.querySelector("i");
      icon.className = "ri-check-line";
      setTimeout(function(){ icon.className = "ri-add-line"; }, 1500);
    });
  }

  return article;
}

function renderProducts(list) {
  if (!productsContainer) return;
  productsContainer.innerHTML = "";
  list.forEach(function(product) { productsContainer.appendChild(createCard(product)); });
  requestAnimationFrame(revealOnScroll);
}

if (productsContainer) renderProducts(products);

const filterBtns = document.querySelectorAll(".filter-btn");
filterBtns.forEach(function(btn) {
  btn.addEventListener("click", function() {
    filterBtns.forEach(function(b){ b.classList.remove("active"); });
    btn.classList.add("active");
    const filter = btn.dataset.filter;
    renderProducts(filter === "all" ? products : products.filter(function(p){ return p.category === filter; }));
  });
});

const searchInput = document.querySelector(".search-input");
if (searchInput) {
  searchInput.addEventListener("input", function(e) {
    const val = e.target.value.toLowerCase();
    renderProducts(products.filter(function(p) {
      return p.title.toLowerCase().includes(val)
          || p.category.toLowerCase().includes(val)
          || p.codigo.toLowerCase().includes(val);
    }));
  });
}

const header = document.querySelector(".header");
window.addEventListener("scroll", function() {
  if (header) header.classList.toggle("scrolled", window.scrollY > 40);
});

document.querySelectorAll(".cart-btn").forEach(function(btn) {
  btn.addEventListener("click", function() { window.location.href = "./cart.html"; });
});

function revealOnScroll() {
  const cards = document.querySelectorAll(".product-card:not(.show)");
  const trigger = window.innerHeight * 0.9;
  cards.forEach(function(el, i) {
    if (el.getBoundingClientRect().top < trigger)
      setTimeout(function(){ el.classList.add("show"); }, i * 60);
  });
}
window.addEventListener("scroll", revealOnScroll);
revealOnScroll();

updateCartBadge();

if (typeof Productos !== 'undefined') {
  loadProductsFromAPI();
}

async function loadCategoriasFilter() {
  const filtersEl = document.getElementById('productsFilters');
  if (!filtersEl) return;

  try {
    const cats = await Categorias.getAll();
    cats.forEach(function(cat) {
      const nombre = cat.nombre_categoria || cat.nombre;
      if (!nombre) return;
      const btn = document.createElement('button');
      btn.className = 'filter-btn';
      btn.dataset.filter = nombre;
      btn.textContent = nombre;
      btn.addEventListener('click', function() {
        filtersEl.querySelectorAll('.filter-btn').forEach(function(b) { b.classList.remove('active'); });
        btn.classList.add('active');
        renderProducts(nombre === 'all' ? products : products.filter(function(p) { return p.category === nombre; }));
      });
      filtersEl.appendChild(btn);
    });

    filtersEl.querySelector('[data-filter="all"]').addEventListener('click', function() {
      filtersEl.querySelectorAll('.filter-btn').forEach(function(b) { b.classList.remove('active'); });
      this.classList.add('active');
      renderProducts(products);
    });
  } catch (e) {
    console.warn('No se pudieron cargar categorías:', e.message);
  }
}

if (typeof Categorias !== 'undefined' && document.getElementById('productsFilters')) {
  loadCategoriasFilter();
}
