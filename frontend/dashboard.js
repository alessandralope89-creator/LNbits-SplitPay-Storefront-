const API_BASE = 'http://127.0.0.1:3000/api';

// WebSocket connection - DESACTIVADO
let socket = null;

function initWebSocket() {
  // NO HACER NADA - WebSocket causa problemas
  console.log('⚠️ WebSocket desactivado en dashboard');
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

  const autoRemove = setTimeout(() => {
    removeToast(toast);
  }, 5000);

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

// Theme toggle (compartido con app.js)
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

async function fetchJSON(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) throw new Error('Request failed');
  return res.json();
}

function inRange(dateStr, from, to) {
  const ts = new Date(dateStr).getTime();
  if (from && ts < from.getTime()) return false;
  if (to && ts > to.getTime()) return false;
  return true;
}

async function bootstrapDashboard() {
  const tableBody = document.getElementById('paymentsTableBody');
  if (!tableBody) return;

  const fromInput = document.getElementById('fromDate');
  const toInput = document.getElementById('toDate');
  const filterBtn = document.getElementById('filterBtn');

  try {
    console.log('🔄 Cargando datos del dashboard...');
    const paymentsResponse = await fetchJSON(`${API_BASE}/payments`);
    const productsResponse = await fetchJSON(`${API_BASE}/products`);
    
    const payments = paymentsResponse.data || [];
    const products = productsResponse.data || [];
    
    console.log('📊 Payments cargados:', payments.length);
    console.log('📦 Products cargados:', products.length);
    
    if (payments.length === 0) {
      console.warn('⚠️ No hay pagos en la base de datos');
      tableBody.innerHTML = '<tr><td colspan="4" style="text-align: center; padding: 2rem;">No hay pagos registrados todavía</td></tr>';
      document.getElementById('totalPayments').textContent = '0';
      document.getElementById('totalAmount').textContent = '0';
      document.getElementById('avgSale').textContent = '0';
      document.getElementById('topProduct').textContent = '-';
      return;
    }

  function render() {
    const fromDate = fromInput.value ? new Date(fromInput.value) : null;
    const toDate = toInput.value ? new Date(toInput.value) : null;

    const filtered = payments.filter((p) => inRange(p.createdAt, fromDate, toDate));
    // Ordenar por fecha (más reciente primero) y limitar vista a 25 filas
    const filteredSorted = [...filtered].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const limited = filteredSorted.slice(0, 25);
    const paidPayments = filtered.filter((p) => p.status === 'paid');

    tableBody.innerHTML = limited
      .map((p) => {
        const product = products.find((x) => x.id === p.productId);
        return `<tr>
          <td>${new Date(p.createdAt).toLocaleString()}</td>
          <td>${product ? product.name : p.productId}</td>
          <td>${p.amount}</td>
          <td>${p.status}</td>
        </tr>`;
      })
      .join('');

    const totalPayments = filtered.length;
    const totalAmount = paidPayments.reduce((sum, p) => sum + p.amount, 0);
    const avgSale = paidPayments.length > 0 ? Math.round(totalAmount / paidPayments.length) : 0;

    // Producto más vendido
    const productSales = {};
    paidPayments.forEach((p) => {
      productSales[p.productId] = (productSales[p.productId] || 0) + 1;
    });
    const topProductId = Object.keys(productSales).reduce((a, b) =>
      productSales[a] > productSales[b] ? a : b, null
    );
    const topProduct = topProductId ? products.find((x) => x.id === topProductId) : null;

    document.getElementById('totalPayments').textContent = totalPayments;
    document.getElementById('totalAmount').textContent = totalAmount;
    document.getElementById('avgSale').textContent = avgSale;
    document.getElementById('topProduct').textContent = topProduct ? topProduct.name : '-';

    const memberTotals = {};
    filtered
      .filter((p) => p.status === 'paid')
      .forEach((p) => {
        const product = products.find((x) => x.id === p.productId);
        if (!product) return;
        Object.entries(product.splits).forEach(([member, pct]) => {
          const share = (p.amount * pct) / 100;
          memberTotals[member] = (memberTotals[member] || 0) + share;
        });
      });

    const labels = Object.keys(memberTotals);
    const values = Object.values(memberTotals);

    // Gráfica de ventas por día
    const salesByDay = {};
    paidPayments.forEach((p) => {
      const day = new Date(p.createdAt).toLocaleDateString();
      salesByDay[day] = (salesByDay[day] || 0) + p.amount;
    });
    const dayLabels = Object.keys(salesByDay).sort();
    const dayValues = dayLabels.map((d) => salesByDay[d]);

    console.log('📈 Datos de ventas por día:', { dayLabels, dayValues });

    const salesCanvas = document.getElementById('salesChart');
    if (!salesCanvas) {
      console.error('❌ Canvas salesChart no encontrado');
      return;
    }
    
    if (window.salesChart && typeof window.salesChart.destroy === 'function') {
      window.salesChart.destroy();
    }
    
    const salesCtx = salesCanvas.getContext('2d');
    window.salesChart = new Chart(salesCtx, {
      type: 'line',
      data: {
        labels: dayLabels,
        datasets: [
          {
            label: 'Sats por día',
            data: dayValues,
            borderColor: '#f59e0b',
            backgroundColor: 'rgba(245, 158, 11, 0.1)',
            fill: true,
            tension: 0.4,
          },
        ],
      },
      options: {
        plugins: {
          legend: { display: false },
        },
        scales: {
          x: { ticks: { color: '#9ca3af' } },
          y: { ticks: { color: '#9ca3af' } },
        },
      },
    });

    // Gráfica de splits por miembro
    console.log('📊 Datos de splits por miembro:', { labels, values });
    
    const splitsCanvas = document.getElementById('splitsChart');
    if (!splitsCanvas) {
      console.error('❌ Canvas splitsChart no encontrado');
      return;
    }
    
    if (window.splitsChart && typeof window.splitsChart.destroy === 'function') {
      window.splitsChart.destroy();
    }
    
    const ctx = splitsCanvas.getContext('2d');
    window.splitsChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Sats por miembro',
            data: values,
            backgroundColor: ['#f97316', '#22c55e', '#38bdf8', '#a855f7'],
          },
        ],
      },
      options: {
        plugins: {
          legend: { display: false },
        },
        scales: {
          x: { ticks: { color: '#9ca3af' } },
          y: { ticks: { color: '#9ca3af' } },
        },
      },
    });
  }

  // Exportar a CSV
  function exportCSV() {
    const fromDate = fromInput.value ? new Date(fromInput.value) : null;
    const toDate = toInput.value ? new Date(toInput.value) : null;
    const filtered = payments.filter((p) => inRange(p.createdAt, fromDate, toDate));
    const filteredSorted = [...filtered].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const limited = filteredSorted.slice(0, 25);

    const headers = ['Fecha', 'Producto', 'Monto (sat)', 'Estado', 'Splits'];
    const rows = limited.map((p) => {
      const product = products.find((x) => x.id === p.productId);
      const splitsStr = product
        ? Object.entries(product.splits)
            .map(([k, v]) => `${k}:${v}%`)
            .join(';')
        : '';
      return [
        new Date(p.createdAt).toLocaleString(),
        product ? product.name : p.productId,
        p.amount,
        p.status,
        splitsStr,
      ];
    });

    const csv = [headers, ...rows].map((row) => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `splitpay-report-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  // Exportar a PDF (simple)
  function exportPDF() {
    const fromDate = fromInput.value ? new Date(fromInput.value) : null;
    const toDate = toInput.value ? new Date(toInput.value) : null;
    const filtered = payments.filter((p) => inRange(p.createdAt, fromDate, toDate));
    const filteredSorted = [...filtered].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const limited = filteredSorted.slice(0, 25);
    const paidPayments = filtered.filter((p) => p.status === 'paid');

    const totalAmount = paidPayments.reduce((sum, p) => sum + p.amount, 0);
    const avgSale = paidPayments.length > 0 ? Math.round(totalAmount / paidPayments.length) : 0;

    let html = `
      <html>
      <head>
        <title>Reporte SplitPay</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 2rem; }
          h1 { color: #f59e0b; }
          table { width: 100%; border-collapse: collapse; margin-top: 1rem; }
          th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
          th { background-color: #f59e0b; color: white; }
          .stats { display: flex; gap: 1rem; margin: 1rem 0; }
          .stat { background: #f0f0f0; padding: 1rem; border-radius: 8px; }
        </style>
      </head>
      <body>
        <h1>⚡ SplitPay Storefront - Reporte</h1>
        <p>Generado: ${new Date().toLocaleString()}</p>
        <div class="stats">
          <div class="stat"><strong>Pagos totales:</strong> ${filtered.length}</div>
          <div class="stat"><strong>Sats cobrados:</strong> ${totalAmount}</div>
          <div class="stat"><strong>Promedio:</strong> ${avgSale} sat</div>
        </div>
        <h2>Detalle de pagos (máx. 25 más recientes)</h2>
        <table>
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Producto</th>
              <th>Monto (sat)</th>
              <th>Estado</th>
              <th>Splits</th>
            </tr>
          </thead>
          <tbody>
    `;

    limited.forEach((p) => {
      const product = products.find((x) => x.id === p.productId);
      const splitsStr = product
        ? Object.entries(product.splits)
            .map(([k, v]) => `${k}: ${v}%`)
            .join(', ')
        : '';
      html += `
        <tr>
          <td>${new Date(p.createdAt).toLocaleString()}</td>
          <td>${product ? product.name : p.productId}</td>
          <td>${p.amount}</td>
          <td>${p.status}</td>
          <td>${splitsStr}</td>
        </tr>
      `;
    });

    html += `
          </tbody>
        </table>
      </body>
      </html>
    `;

    const win = window.open('', '_blank');
    win.document.write(html);
    win.document.close();
    win.print();
  }

  document.getElementById('exportCSV').addEventListener('click', exportCSV);
  document.getElementById('exportPDF').addEventListener('click', exportPDF);

  filterBtn.addEventListener('click', render);
  render();
  
  } catch (error) {
    console.error('❌ Error cargando dashboard:', error);
    tableBody.innerHTML = `
      <tr>
        <td colspan="4" style="text-align: center; padding: 2rem; color: var(--error);">
          ❌ Error cargando datos<br>
          <small>${error.message}</small><br>
          <small>Verifica que el backend esté corriendo en http://localhost:3000</small>
        </td>
      </tr>
    `;
    document.getElementById('totalPayments').textContent = 'Error';
    document.getElementById('totalAmount').textContent = 'Error';
    document.getElementById('avgSale').textContent = 'Error';
    document.getElementById('topProduct').textContent = 'Error';
  }
}

window.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initWebSocket();
  
  const themeBtn = document.getElementById('themeToggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', toggleTheme);
  }
  
  bootstrapDashboard();
});
