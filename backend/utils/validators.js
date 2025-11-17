function validateProductPayload(body) {
  if (!body || typeof body !== 'object') {
    return { valid: false, message: 'Invalid body' };
  }

  const { name, price, splits } = body;

  if (!name || typeof name !== 'string') {
    return { valid: false, message: 'Missing product name' };
  }

  if (typeof price !== 'number' || price <= 0) {
    return { valid: false, message: 'Invalid price' };
  }

  if (!splits || typeof splits !== 'object') {
    return { valid: false, message: 'Splits must be an object' };
  }

  const percentages = Object.values(splits).map((v) => Number(v));
  if (percentages.some((p) => isNaN(p) || p <= 0)) {
    return { valid: false, message: 'Invalid split percentage' };
  }

  const total = percentages.reduce((a, b) => a + b, 0);
  if (total !== 100) {
    return { valid: false, message: 'Split percentages must sum to 100' };
  }

  return { valid: true };
}

function validatePaymentWebhook(payload) {
  if (!payload || typeof payload !== 'object') {
    return { valid: false, message: 'Invalid payload' };
  }

  if (!payload.payment_hash) {
    return { valid: false, message: 'Missing payment_hash' };
  }

  return { valid: true };
}

module.exports = {
  validateProductPayload,
  validatePaymentWebhook,
};
