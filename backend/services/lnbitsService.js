const axios = require('axios');
const config = require('../config');

const client = axios.create({
  baseURL: config.lnbits.url,
  headers: {
    'X-Api-Key': config.lnbits.apiKey || '',
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

async function createInvoice(amount, memo) {
  try {
    const body = {
      out: false,
      amount: amount,
      memo: memo || 'Lightning payment',
      unit: 'sat',
    };

    const res = await client.post('/api/v1/payments', body);
    const data = res.data;

    if (!data || !data.bolt11) {
      throw new Error('Invalid LNbits response: no bolt11');
    }

    return data;
  } catch (err) {
    console.error('LNbits createInvoice error:', err.response?.data || err.message);
    throw new Error('Failed to create invoice with LNbits');
  }
}

async function checkInvoice(paymentHash) {
  try {
    const res = await client.get(`/api/v1/payments/${paymentHash}`);
    const data = res.data;

    return {
      paid: !!data.paid,
      details: data,
    };
  } catch (err) {
    console.error('LNbits checkInvoice error:', err.response?.data || err.message);
    throw new Error('Failed to check invoice with LNbits');
  }
}

async function createSplitWallet(splits) {
  try {
    // Placeholder for LNbits SplitPayments extension integration.
    // Here you would call the SplitPayments extension API to configure
    // automatic revenue sharing to the target wallets based on percentages.
    return { configured: true, splits };
  } catch (err) {
    console.error('LNbits createSplitWallet error:', err.response?.data || err.message);
    throw new Error('Failed to configure split payments with LNbits');
  }
}

async function generateLNURL(amount, memo) {
  // High-level wrapper; actual LNURL callback is handled in utils/lnurl
  return { amount, memo };
}

module.exports = {
  createInvoice,
  checkInvoice,
  createSplitWallet,
  generateLNURL,
};
