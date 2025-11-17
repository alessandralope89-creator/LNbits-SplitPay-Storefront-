const { bech32 } = require('bech32');
const config = require('../config');
const lnbitsService = require('../services/lnbitsService');

async function generateLNURLPay(productId, amount, memo) {
  const callbackUrl = `${config.publicBaseUrl}/api/payments/lnurl/callback/${productId}`;

  const words = bech32.toWords(Buffer.from(callbackUrl, 'utf8'));
  const lnurl = bech32.encode('lnurl', words, 1023);

  return {
    lnurl,
    callback: callbackUrl,
    maxSendable: amount * 1000,
    minSendable: amount * 1000,
    metadata: JSON.stringify([["text/plain", memo]]),
  };
}

async function handleLNURLCallback(req, res) {
  try {
    const { productId } = req.params;

    if (!req.query.amount) {
      return res.status(400).json({ status: 'ERROR', reason: 'Missing amount' });
    }

    const amountMsat = Number(req.query.amount);
    const amountSat = Math.floor(amountMsat / 1000);

    const memo = `LNURL-Pay product ${productId}`;

    const invoice = await lnbitsService.createInvoice(amountSat, memo);

    res.json({
      pr: invoice.bolt11,
      routes: [],
    });
  } catch (err) {
    console.error('LNURL callback error:', err);
    res.status(500).json({ status: 'ERROR', reason: 'Failed to generate invoice' });
  }
}

module.exports = {
  generateLNURLPay,
  handleLNURLCallback,
};
