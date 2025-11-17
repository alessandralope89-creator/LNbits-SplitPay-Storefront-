# ⚡ SplitPay Storefront

> **Solución automática para dividir pagos Lightning entre múltiples personas**

Una tienda e-commerce completa que integra **LNbits** y **Lightning Network** para crear invoices y dividir pagos automáticamente entre múltiples miembros usando la extensión **SplitPayments**.

[![Lightning Network](https://img.shields.io/badge/Lightning-Network-orange?style=flat-square&logo=lightning)](https://lightning.network/)
[![LNbits](https://img.shields.io/badge/LNbits-Integration-blue?style=flat-square)](https://lnbits.com/)
[![Node.js](https://img.shields.io/badge/Node.js-v18+-green?style=flat-square&logo=node.js)](https://nodejs.org/)
[![SQLite](https://img.shields.io/badge/SQLite-Database-003B57?style=flat-square&logo=sqlite)](https://www.sqlite.org/)

---

## 🎯 Problema que Resuelve

Los creadores de contenido, equipos de desarrollo y negocios colaborativos necesitan una forma **automática, transparente y sin intermediarios** de dividir ingresos. 

**Casos de uso:**
- 👥 **Equipos de desarrollo**: 3 devs trabajan en un proyecto → cada venta se divide automáticamente (40%-30%-30%)
- 🎙️ **Creadores de contenido**: Podcast con múltiples hosts → ingresos por sponsors divididos al instante
- 🛍️ **Negocios colaborativos**: Tienda online con múltiples proveedores → cada uno recibe su porcentaje automáticamente
- 📚 **Cursos online**: Instructor + plataforma + diseñador → splits automáticos por cada venta

---

## ✨ Características Principales

### 🔥 Core Features
- ⚡ **Pagos Lightning instantáneos** con LNbits API
- 💰 **Split Payments automáticos** con porcentajes personalizables
- 💾 **Base de datos SQLite persistente** (los datos NO se pierden)
- 🔔 **Webhooks en tiempo real** para notificaciones de pago
- 🔌 **WebSockets (Socket.IO)** para actualizaciones instantáneas
- 📊 **Dashboard con analytics** y gráficas interactivas

### 🎨 UX/UI Avanzada
- 🌙 **Dark/Light mode** con persistencia
- 🎉 **Confetti animations** al confirmar pagos
- 🍞 **Toast notifications** no intrusivas
- 📱 **Responsive design** (mobile-first)
- 📋 **Copy/Share/Download** buttons para QR e invoices
- ⏳ **Loading states** y skeleton loaders

### 📈 Dashboard Profesional
- 📊 **4 métricas clave**: Total pagos, Sats cobrados, Promedio de venta, Top producto
- 📉 **Gráfica de ventas por día** (Chart.js)
- 📊 **Gráfica de ingresos por miembro** (barras)
- 🗓️ **Filtros por fecha**
- 📄 **Exportación CSV/PDF**

---

## 🏗️ Arquitectura Técnica

### Stack Tecnológico

**Backend:**
```bash
Node.js + Express.js
SQLite (better-sqlite3)
Socket.IO (WebSockets)
LNbits API Integration
```

**Frontend:**
```bash
HTML5 + CSS3 + Vanilla JavaScript
Chart.js (gráficas)
Socket.IO Client
Canvas Confetti
```

### Estructura del Proyecto

```bash
splitpay-storefront/
├── backend/
│   ├── controllers/          # Lógica de negocio
│   │   ├── productsController.js
│   │   └── paymentsController.js
│   ├── routes/               # Endpoints API
│   │   ├── products.js
│   │   ├── payments.js
│   │   └── webhooks.js
│   ├── services/             # Integraciones externas
│   │   └── lnbitsService.js
│   ├── utils/                # Utilidades
│   │   ├── qr.js
│   │   ├── lnurl.js
│   │   └── validators.js
│   ├── db/                   # Base de datos
│   │   ├── index.js
│   │   └── splitpay.db
│   ├── config/               # Configuración
│   │   └── index.js
│   ├── server.js             # Servidor principal
│   ├── package.json
│   └── .env
├── frontend/
│   ├── index.html            # Tienda (home)
│   ├── product.html          # Página de producto
│   ├── dashboard.html        # Dashboard analytics
│   ├── app.js                # Lógica principal
│   ├── dashboard.js          # Lógica dashboard
│   ├── styles.css            # Estilos globales
│   └── qr.js                 # Utilidades QR
└── README.md
```

## 🚀 Instalación y Configuración

### Prerrequisitos

- **Node.js** v18+ ([Descargar](https://nodejs.org/))
- **LNbits** instance con API key ([chirilicas.com](http://chirilicas.com:5000) o tu propia instancia)
- **Zeus Wallet** o cualquier wallet Lightning compatible

### 1. Clonar el Repositorio

```bash
git clone https://github.com/TU_USUARIO/splitpay-storefront.git
cd splitpay-storefront
```

### 2. Configurar Backend

```bash
cd backend
npm install
```

#### Configurar Variables de Entorno

Copia el archivo de ejemplo:

```bash
cp .env.example .env
```

Edita `.env` con tus credenciales:

```env
LNBITS_URL=http://chirilicas.com:5000
LNBITS_API_KEY=TU_API_KEY_DE_LNBITS
PUBLIC_BASE_URL=http://localhost:3000
PORT=3000
CORS_ORIGIN=http://localhost:5500
```

- `LNBITS_URL`: URL base de tu servidor LNbits.
- `LNBITS_API_KEY`: API key de la wallet (admin o invoice key según tu setup).
- `PUBLIC_BASE_URL`: URL pública del backend (para callbacks LNURL y webhooks).
- `CORS_ORIGIN`: origen permitido del frontend.

## 3. Frontend: cómo correr

La carpeta `frontend` es estática. Opciones:

- Abrir `frontend/index.html` directamente con Live Server (VSCode) en `http://localhost:5500`.
- O servirla con cualquier servidor HTTP estático.

Asegúrate de que la URL del backend en los JS (`API_BASE`) apunte a `http://localhost:3000/api`.

## 4. Endpoints principales

### Productos

- `GET /api/products`
  - Lista todos los productos.
- `POST /api/products`
  - Crea un producto con splits.
  - Body de ejemplo:

    ```json
    {
      "name": "Mi Producto",
      "price": 500,
      "splits": {
        "Kevin": 40,
        "Oscar": 30,
        "Juan": 30
      }
    }
    ```

### Pagos

- `POST /api/payments/:productId`
  - Crea un invoice BOLT11, QR base64 y LNURL-Pay.
  - Respuesta:

    ```json
    {
      "success": true,
      "data": {
        "invoice": "bolt11...",
        "paymentHash": "...",
        "amount": 500,
        "qrBase64": "data:image/png;base64,...",
        "lnurl": "LNURL1...",
        "lnurlQR": "data:image/png;base64,..."
      }
    }
    ```

- `GET /api/payments/check/:paymentHash`
  - Verifica si un invoice fue pagado.

- `POST /api/webhooks/lnbits`
  - Endpoint para webhooks de LNbits. Recibe notificaciones cuando se confirma un pago.
  - Emite eventos WebSocket a todos los clientes conectados.

- `GET /api/payments`
  - Lista pagos registrados (para el dashboard).

### LNURL-Pay

- `GET /api/payments/lnurl/:productId`
  - Genera los datos LNURL-Pay (lnurl bech32 + metadata).

- `GET /api/payments/lnurl/callback/:productId`
  - Callback estándar LNURL-Pay v1.
  - LNbits genera el invoice en este endpoint.

## 5. Flujo: crear producto y pagar

1. Arranca el backend:

   ```bash
   cd backend
   npm install
   npm start
   ```

2. Abre el frontend (`index.html`) con Live Server.
3. En la home, pulsa **"Crear producto demo"** para generar un producto con splits:

   ```json
   {
     "name": "Producto Demo Lightning",
     "price": 500,
     "splits": {
       "Kevin": 40,
       "Daniela": 30,
       "Aracely": 30
     }
   }
   ```

4. Haz clic en **"Comprar"** y entrarás en `product.html?id=...`.
5. Ahí verás:
   - QR de invoice Lightning.
   - QR de LNURL-Pay.
   - Texto BOLT11 y LNURL.
   - Botón **"Pagar con Zeus ⚡"** (usa `lightning:invoice`).
6. Paga con Zeus / Phoenix / Blixt / Breez.
7. El frontend hace polling a `GET /api/payments/check/:paymentHash` para marcar el pago como recibido.

## 6. Zeus Wallet: cómo pagar

En `product.html`:

- El botón `Pagar con Zeus ⚡` construye automáticamente la URL `lightning:<invoice>`.
- En móvil, el enlace se abre directamente con Zeus.
- En escritorio, puedes escanear el QR Invoice o el QR LNURL con tu wallet.

## 7. LNURL-Pay: cómo probar

- Usa cualquier wallet compatible (Zeus, Phoenix, Blixt, Breez).
- Escanea el QR LNURL-Pay.
- La wallet llamará al callback `.../api/payments/lnurl/callback/:productId`.
- El backend genera un invoice LNbits y se lo devuelve a la wallet.

## 8. Split Payments

- Cada producto define un objeto `splits`:

  ```json
  {
    "Kevin": 40,
    "Daniela": 30,
    "Aracely": 30
  }
  ```

- El backend valida que los porcentajes suman 100.
- En el dashboard se calcula el total por miembro usando esos porcentajes para todos los pagos `paid`.
- Para producción, puedes conectar esto a la extensión **SplitPayments** de LNbits dentro de `services/lnbitsService.js`.

## 9. Dashboard

- Abre `dashboard.html`.
- Verás:
  - **Estadísticas**: Total de pagos, sats cobrados, promedio de venta, producto más vendido.
  - **Gráfica de ventas por día** (línea) con Chart.js.
  - **Gráfica de ingresos por miembro** (barras) con Chart.js.
  - **Tabla de pagos** con fecha, producto, monto y estado.
  - **Filtro por rango de fechas**.
  - **Exportación**: Botones para descargar reportes en CSV y PDF.
  - **Notificaciones en tiempo real** cuando se confirma un pago (vía WebSocket).

## 10. Webhooks y notificaciones en tiempo real 🔔

### ¿Qué son los webhooks?

Los webhooks permiten que LNbits notifique automáticamente a tu backend cuando ocurre un evento (como un pago confirmado), en lugar de hacer polling constante.

### Configurar webhook en LNbits:

1. Abre tu wallet en LNbits: `http://chirilicas.com:5000/wallet?wal=TU_WALLET_ID`
2. Ve a la sección de **API** o **Webhooks**
3. Configura la URL del webhook:
   ```
   http://TU_DOMINIO:3000/api/webhooks/lnbits
   ```
   - En desarrollo local: `http://localhost:3000/api/webhooks/lnbits`
   - En producción: `https://tudominio.com/api/webhooks/lnbits`

4. LNbits enviará un POST a esta URL cuando se confirme un pago:
   ```json
   {
     "payment_hash": "abc123...",
     "paid": true,
     "amount": 500
   }
   ```

### Flujo de notificaciones:

```
┌─────────┐    Pago      ┌─────────┐   Webhook    ┌──────────┐   WebSocket   ┌──────────┐
│ Cliente │ ──────────> │ LNbits  │ ──────────> │ Backend  │ ───────────> │ Frontend │
│ (Zeus)  │             │         │   HTTP POST  │ (Node.js)│   Evento      │ (Browser)│
└─────────┘             └─────────┘              └──────────┘              └──────────┘
                                                       │
                                                       ├─ Actualiza estado
                                                       └─ Emite evento 'payment-confirmed'
```

### Notificaciones Toast:

Cuando se confirma un pago, el frontend muestra automáticamente una notificación toast con:
- ✅ Icono de éxito
- Título: "¡Pago recibido! ⚡"
- Mensaje: "500 sats confirmados"
- Auto-cierre después de 5 segundos
- Botón para cerrar manualmente

### WebSocket en el frontend:

El frontend se conecta automáticamente al servidor WebSocket y escucha eventos:

```javascript
socket.on('payment-confirmed', (data) => {
  showToast('success', '¡Pago recibido! ⚡', `${data.amount} sats confirmados`);
  // Actualizar UI automáticamente
});
```

## 🌐 Deploy en Producción

### Backend (Render / Railway / Fly.io)

1. Conecta tu repositorio de GitHub
2. Configura las variables de entorno
3. Deploy automático desde `main` branch

### Frontend (Vercel / Netlify)

1. Deploy carpeta `frontend` como sitio estático
2. Actualiza `API_BASE` en `app.js` con la URL del backend
3. Deploy automático

---

## 📸 Screenshots

### Tienda Principal
![Tienda](docs/screenshots/store.png)

### Página de Producto con QR
![Producto](docs/screenshots/product.png)

### Dashboard con Analytics
![Dashboard](docs/screenshots/dashboard.png)

---

## 🎓 Aprendizajes del Proyecto

### Técnicos:
- ⚡ Integración profunda con Lightning Network APIs
- 🔌 Implementación de WebSockets para real-time updates
- 💾 Diseño de esquemas de base de datos relacionales
- 🔔 Manejo de webhooks y callbacks
- 🎨 Desarrollo de UX moderna sin frameworks

### De Negocio:
- 💡 Identificación de problemas reales en pagos colaborativos
- 🤝 Importancia de la transparencia en divisiones de ingresos
- ⚡ Ventajas de Lightning Network sobre sistemas tradicionales
- 🎯 Valor de la automatización en procesos financieros

---

## 🤝 Contribuir

¿Quieres mejorar SplitPay Storefront?

1. Fork el repositorio
2. Crea una rama: `git checkout -b feature/nueva-funcionalidad`
3. Commit tus cambios: `git commit -m 'Agregar nueva funcionalidad'`
4. Push a la rama: `git push origin feature/nueva-funcionalidad`
5. Abre un Pull Request

---

## 📝 Licencia

Este proyecto está bajo la licencia MIT. Ver archivo `LICENSE` para más detalles.

---

## 👥 Equipo

Desarrollado para el **Hackathon de Node Nation ⚡🇸🇻**

- **[Tu Nombre]** - [@tu_telegram](https://t.me/tu_telegram)
- **[Nombre 2]** - [@telegram2](https://t.me/telegram2)
- **[Nombre 3]** - [@telegram3](https://t.me/telegram3)

---

## 🙏 Agradecimientos

- **Node Nation** por organizar este increíble hackathon
- **LNbits** por su excelente API y documentación
- **Lightning Network** por hacer posible pagos instantáneos
- **Comunidad Bitcoin El Salvador** por el apoyo constante

---

## 📚 Recursos Adicionales

- [Lightning Network Docs](https://docs.lightning.engineering/)
- [LNbits Documentation](https://github.com/lnbits/lnbits)
- [LNURL Specification](https://github.com/lnurl/luds)
- [Zeus Wallet](https://zeusln.app/)
- [Node Nation](https://nodenation.sv/)

---

## 🔗 Links Importantes

- **Demo Video**: [Ver en Rumble](TU_LINK_AQUI)
- **GitHub Repo**: [splitpay-storefront](https://github.com/TU_USUARIO/splitpay-storefront)
- **LNbits Instance**: [chirilicas.com](http://chirilicas.com:5000)

---

<div align="center">

**⚡ Construido con Lightning Network ⚡**

**🇸🇻 Hecho en El Salvador 🇸🇻**

**🏆 Node Nation Hackathon 2024 🏆**

</div>
