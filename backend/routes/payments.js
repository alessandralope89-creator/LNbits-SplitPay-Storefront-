const express = require('express');
const router = express.Router();

const paymentsController = require('../controllers/paymentsController');
const lnurlUtil = require('../utils/lnurl');

router.post('/:productId', paymentsController.createPayment);
router.get('/check/:paymentHash', paymentsController.checkPayment);
router.post('/webhook/payment', paymentsController.handleWebhook);
router.get('/', paymentsController.listPayments);

router.get('/lnurl/:productId', async (req, res) => {
  try {
    const { productId } = req.params;
    const { amount, memo } = req.query;
    const lnurlData = await lnurlUtil.generateLNURLPay(productId, Number(amount) || 0, memo || 'LNURL-Pay');
    res.json({ success: true, data: lnurlData });
  } catch (err) {
    console.error('lnurl route error:', err);
    res.status(500).json({ success: false, message: 'Failed to generate LNURL' });
  }
});

router.get('/lnurl/callback/:productId', lnurlUtil.handleLNURLCallback);

module.exports = router;
