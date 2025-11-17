const requiredEnv = ['LNBITS_URL', 'LNBITS_API_KEY', 'PUBLIC_BASE_URL'];

requiredEnv.forEach((key) => {
  if (!process.env[key]) {
    console.warn(`[config] Warning: ${key} is not set. Some features may not work correctly.`);
  }
});

module.exports = {
  port: process.env.PORT || 3000,
  lnbits: {
    url: process.env.LNBITS_URL,
    apiKey: process.env.LNBITS_API_KEY,
    walletId: process.env.LNBITS_WALLET_ID,
    splitExtensionSlug: process.env.LNBITS_SPLIT_EXTENSION_SLUG || 'splitpayments',
  },
  publicBaseUrl: process.env.PUBLIC_BASE_URL || 'http://localhost:3000',
  corsOrigin: process.env.CORS_ORIGIN || '*',
};
