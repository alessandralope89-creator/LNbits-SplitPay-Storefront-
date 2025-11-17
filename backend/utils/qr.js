// Usar QR Server API (como en Minetest) para generar QR reales escaneables por Zeus
function invoiceToQR(bolt11) {
  if (!bolt11) throw new Error('Missing invoice');
  const data = `lightning:${bolt11}`;
  const encoded = encodeURIComponent(data);
  // QR Server API: genera PNG real de 300x300
  return `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encoded}`;
}

function lnurlToQR(lnurl) {
  if (!lnurl) throw new Error('Missing LNURL');
  const encoded = encodeURIComponent(lnurl);
  return `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encoded}`;
}

module.exports = {
  invoiceToQR,
  lnurlToQR,
};
