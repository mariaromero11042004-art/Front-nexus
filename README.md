# NovaTech — Frontend

Interfaz web del e-commerce NovaTech, desarrollada en HTML, CSS y JavaScript vanilla.

## Estructura

```
novatech-front/
├── index.html          # Página principal
├── login.html          # Inicio de sesión
├── register.html       # Registro de usuario
├── profile.html        # Perfil del usuario
├── products.html       # Catálogo de productos
├── categories.html     # Categorías
├── cart.html           # Carrito de compras
├── pedidos.html        # Mis pedidos
├── resenas.html        # Mis reseñas
├── admin.html          # Panel de administración
├── css/
│   ├── style.css           # Importador principal
│   ├── global/             # Reset, variables y estilos base
│   ├── components/         # Navbar, botones, cards, footer
│   └── pages/              # Estilos por página
└── js/
    ├── api.js              # Llamadas a la API
    ├── app.js              # Lógica general
    ├── auth.js             # Autenticación
    ├── navbar-auth.js      # Navbar dinámico y menú hamburguesa
    ├── categories.js       # Lógica de categorías
    └── admin.js            # Lógica del panel admin
```

## Tecnologías

- HTML5, CSS3, JavaScript ES6+
- [DM Sans / Syne / Space Mono](https://fonts.google.com/) — tipografías
- [Remix Icon](https://remixicon.com/) — iconos
- CSS custom properties para theming

## Correr localmente

No requiere instalación. Abre `index.html` directamente en el navegador o usa una extensión como **Live Server** en VS Code.

> La app consume una API REST. Para ver los datos reales debe estar corriendo el backend de NovaTech.

## Funcionalidades

- Diseño responsive con menú hamburguesa en mobile
- Autenticación con roles (cliente / administrador)
- Navbar dinámico según sesión activa
- Carrito de compras persistente en localStorage
- Panel de administración protegido por rol
