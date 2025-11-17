const API_BASE = 'http://127.0.0.1:3000/api';
const DEBUG = new URLSearchParams(window.location.search).get('debug') === '1';

// WebSocket connection - PERMANENTEMENTE DESACTIVADO
let socket = null;

function initWebSocket() {
  // NO HACER NADA - WebSocket causa bucles
  console.log('⚠️ WebSocket desactivado');
  return;
}

// Confetti animation
function launchConfetti() {
  if (typeof confetti === 'undefined') return;
  
  const duration = 3 * 1000;
  const animationEnd = Date.now() + duration;
  const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

  function randomInRange(min, max) {
    return Math.random() * (max - min) + min;
  }

  const interval = setInterval(function() {
    const timeLeft = animationEnd - Date.now();

    if (timeLeft <= 0) {
      return clearInterval(interval);
    }

    const particleCount = 50 * (timeLeft / duration);

    confetti(Object.assign({}, defaults, {
      particleCount,
      origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 }
    }));
    confetti(Object.assign({}, defaults, {
      particleCount,
      origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 }
    }));
  }, 250);
}

// Toast notifications
function showToast(type = 'success', title, message) {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const icons = {
    success: '✅',
    error: '❌',
    info: 'ℹ️',
  };

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <div class="toast-icon">${icons[type] || icons.info}</div>
    <div class="toast-content">
      <div class="toast-title">${title}</div>
      ${message ? `<div class="toast-message">${message}</div>` : ''}
    </div>
    <button class="toast-close">×</button>
  `;

  container.appendChild(toast);

  // Auto-remove después de 5 segundos
  const autoRemove = setTimeout(() => {
    removeToast(toast);
  }, 5000);

  // Botón de cerrar
  const closeBtn = toast.querySelector('.toast-close');
  closeBtn.addEventListener('click', () => {
    clearTimeout(autoRemove);
    removeToast(toast);
  });
}

function removeToast(toast) {
  toast.classList.add('removing');
  setTimeout(() => {
    toast.remove();
  }, 300);
}

// Theme toggle
function initTheme() {
  const savedTheme = localStorage.getItem('theme') || 'dark';
  document.documentElement.className = savedTheme;
  updateThemeIcon(savedTheme);
}

function toggleTheme() {
  const current = document.documentElement.className || 'dark';
  const newTheme = current === 'dark' ? 'light' : 'dark';
  document.documentElement.className = newTheme;
  localStorage.setItem('theme', newTheme);
  updateThemeIcon(newTheme);
}

function updateThemeIcon(theme) {
  const btn = document.getElementById('themeToggle');
  if (btn) {
    btn.textContent = theme === 'dark' ? '☀️' : '🌙';
  }
}

// Loading overlay
function showLoading(message = 'Cargando...') {
  const overlay = document.createElement('div');
  overlay.className = 'loading-overlay';
  overlay.id = 'loadingOverlay';
  overlay.innerHTML = `
    <div class="loading-content">
      <div class="spinner"></div>
      <p>${message}</p>
    </div>
  `;
  document.body.appendChild(overlay);
}

function hideLoading() {
  const overlay = document.getElementById('loadingOverlay');
  if (overlay) {
    overlay.remove();
  }
}

// Copiar al portapapeles con feedback visual
async function copyToClipboard(text, button) {
  try {
    await navigator.clipboard.writeText(text);
    
    // Feedback visual
    const originalText = button.innerHTML;
    button.classList.add('copied');
    button.innerHTML = '✓ Copiado';
    
    setTimeout(() => {
      button.classList.remove('copied');
      button.innerHTML = originalText;
    }, 2000);
    
    showToast('success', '¡Copiado!', 'Texto copiado al portapapeles');
  } catch (err) {
    showToast('error', 'Error', 'No se pudo copiar al portapapeles');
  }
}

// Compartir link de pago
async function sharePaymentLink() {
  const url = window.location.href;
  
  if (navigator.share) {
    try {
      await navigator.share({
        title: 'Pago Lightning',
        text: '¡Paga con Bitcoin Lightning!',
        url: url,
      });
      showToast('success', '¡Compartido!', 'Link compartido exitosamente');
    } catch (err) {
      if (err.name !== 'AbortError') {
        copyToClipboardFallback(url);
      }
    }
  } else {
    copyToClipboardFallback(url);
  }
}

async function copyToClipboardFallback(text) {
  try {
    await navigator.clipboard.writeText(text);
    showToast('success', '¡Link copiado!', 'Puedes compartirlo manualmente');
  } catch (err) {
    showToast('error', 'Error', 'No se pudo copiar el link');
  }
}

// Descargar QR como PNG
function downloadQR(imgElement, filename) {
  try {
    const link = document.createElement('a');
    link.download = filename;
    link.href = imgElement.src;
    link.click();
    showToast('success', '¡Descargado!', 'QR guardado como imagen');
  } catch (err) {
    showToast('error', 'Error', 'No se pudo descargar el QR');
  }
}

function isMobile() {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent
  );
}

async function fetchJSON(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    let bodyText = '';
    try {
      bodyText = await res.text();
    } catch (e) {}
    if (DEBUG) {
      console.error('fetchJSON error', { url, status: res.status, bodyText });
    }
    throw new Error(`Request failed: ${res.status} ${bodyText}`);
  }
  return res.json();
}

async function bootstrapIndex() {
  const listEl = document.getElementById('productsList');
  if (!listEl) return;

  try {
    const { data } = await fetchJSON(`${API_BASE}/products`);

    if (!data.length) {
      listEl.innerHTML = '<p class="muted">No hay productos aún. Crea uno demo.</p>';
    } else {
      listEl.innerHTML = data
        .map(
          (p) => `
        <article class="card">
          <div class="card-header">
            <h3>${p.name}</h3>
            <span class="badge">${p.price} sat</span>
          </div>
          <p class="muted">Splits: ${Object.entries(p.splits)
            .map(([k, v]) => `${k} ${v}%`)
            .join(' · ')}</p>
          <div style="margin-top:0.75rem; display:flex; justify-content:flex-end;">
            <a class="btn primary" href="product.html?id=${p.id}">Comprar</a>
          </div>
        </article>`
        )
        .join('');
    }
  } catch (err) {
    const base = 'Error cargando productos.';
    const extra = DEBUG ? ` Detalle: ${err.message}` : '';
    listEl.innerHTML = `<p class="muted">${base}${extra}</p>`;
    if (DEBUG) {
      console.error('bootstrapIndex error', err);
    }
  }

  const addBtn = document.getElementById('addProductBtn');
  if (addBtn) {
    addBtn.addEventListener('click', async () => {
      try {
        const body = {
          name: 'Producto Demo Lightning',
          price: 500,
          splits: {
            Kevin: 40,
            Daniela: 30,
            Aracely: 30,
          },
        };
        await fetchJSON(`${API_BASE}/products`, {
          method: 'POST',
          body: JSON.stringify(body),
        });
        location.reload();
      } catch (err) {
        alert('No se pudo crear el producto demo');
      }
    });
  }
}

async function bootstrapProduct() {
  const nameEl = document.getElementById('productName');
  if (!nameEl) return;

  const params = new URLSearchParams(location.search);
  const id = params.get('id');
  if (!id) return;

  try {
    const { data: products } = await fetchJSON(`${API_BASE}/products`);
    const product = products.find((p) => String(p.id) === String(id));
    if (!product) return;

    nameEl.textContent = product.name;
    document.getElementById('productPrice').textContent = `${product.price} sat`;
    document.getElementById('productSplits').textContent =
      'Splits: ' +
      Object.entries(product.splits)
        .map(([k, v]) => `${k} ${v}%`)
        .join(' · ');

    showLoading('Generando invoice Lightning...');
    const { data: payment } = await fetchJSON(`${API_BASE}/payments/${id}`, {
      method: 'POST',
      body: JSON.stringify({}),
    });
    hideLoading();

    document.getElementById('invoiceQR').src = payment.qrBase64;
    document.getElementById('invoiceText').textContent = payment.invoice;

    document.getElementById('lnurlQR').src = payment.lnurlQR;
    document.getElementById('lnurlText').textContent = payment.lnurl;

    const zeusBtn = document.getElementById('zeusBtn');
    const lightningLink = `lightning:${payment.invoice}`;
    zeusBtn.href = lightningLink;
    zeusBtn.addEventListener('click', (e) => {
      if (!isMobile()) {
        e.preventDefault();
      }
    });

    // Botones de copiar
    const copyInvBtn = document.getElementById('copyInvoiceBtn');
    if (copyInvBtn) {
      copyInvBtn.addEventListener('click', () => {
        copyToClipboard(payment.invoice, copyInvBtn);
      });
    }

    const copyLnurlBtn = document.getElementById('copyLnurlBtn');
    if (copyLnurlBtn) {
      copyLnurlBtn.addEventListener('click', () => {
        copyToClipboard(payment.lnurl, copyLnurlBtn);
      });
    }

    // Botones de descargar QR
    const downloadInvQR = document.getElementById('downloadInvoiceQR');
    if (downloadInvQR) {
      downloadInvQR.addEventListener('click', () => {
        const qrImg = document.getElementById('invoiceQR');
        downloadQR(qrImg, `invoice-${product.name.replace(/\s+/g, '-')}.png`);
      });
    }

    const downloadLnurlQR = document.getElementById('downloadLnurlQR');
    if (downloadLnurlQR) {
      downloadLnurlQR.addEventListener('click', () => {
        const qrImg = document.getElementById('lnurlQR');
        downloadQR(qrImg, `lnurl-${product.name.replace(/\s+/g, '-')}.png`);
      });
    }

    // Botón de compartir
    const shareBtn = document.getElementById('shareBtn');
    if (shareBtn) {
      shareBtn.addEventListener('click', sharePaymentLink);
    }

    const statusEl = document.getElementById('paymentStatus');

    setInterval(async () => {
      try {
        const { data: status } = await fetchJSON(
          `${API_BASE}/payments/check/${payment.paymentHash}`
        );
        if (status.paid) {
          statusEl.textContent = 'Pago recibido ✔';
          statusEl.classList.add('paid');
        }
      } catch (err) {}
    }, 5000);
  } catch (err) {}
}

window.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initWebSocket();
  
  const themeBtn = document.getElementById('themeToggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', toggleTheme);
  }
  
  bootstrapIndex();
  bootstrapProduct();
});
