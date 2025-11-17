const lnbitsService = require('../services/lnbitsService');
const qrUtil = require('../utils/qr');
const lnurlUtil = require('../utils/lnurl');
const { validatePaymentWebhook } = require('../utils/validators');
const { paymentQueries, productQueries } = require('../db');

async function createPayment(req, res) {
  try {
    const { productId } = req.params;
    const productRow = productQueries.getById.get(productId);

    if (!productRow) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const product = {
      id: String(productRow.id),
      name: productRow.name,
      price: productRow.price,
      splits: JSON.parse(productRow.splits),
    };

    const amount = product.price;
    const memo = `Purchase: ${product.name}`;

    const invoice = await lnbitsService.createInvoice(amount, memo);

    const qrBase64 = qrUtil.invoiceToQR(invoice.bolt11);
    const lnurlData = await lnurlUtil.generateLNURLPay(product.id, amount, memo);
    const lnurlQR = qrUtil.lnurlToQR(lnurlData.lnurl);

    const createdAt = new Date().toISOString();
    
    paymentQueries.create.run(
      productId,
      invoice.payment_hash,
      invoice.bolt11,
      amount,
      'pending',
      JSON.stringify(product.splits),
      createdAt
    );

    res.status(201).json({
      success: true,
      data: {
        invoice: invoice.bolt11,
        paymentHash: invoice.payment_hash,
        amount,
        qrBase64,
        lnurl: lnurlData.lnurl,
        lnurlQR,
      },
    });
  } catch (err) {
    console.error('createPayment error:', err);
    res.status(500).json({ success: false, message: err.message || 'Failed to create payment' });
  }
}

async function checkPayment(req, res) {
  try {
    const { paymentHash } = req.params;
    const status = await lnbitsService.checkInvoice(paymentHash);

    const payment = paymentQueries.getByHash.get(paymentHash);
    if (payment && status.paid) {
      const paidAt = new Date().toISOString();
      paymentQueries.updateStatus.run('paid', paidAt, paymentHash);
    }

    res.json({ success: true, data: status });
  } catch (err) {
    console.error('checkPayment error:', err);
    res.status(500).json({ success: false, message: err.message || 'Failed to check payment' });
  }
}

function handleWebhook(req, res) {
  try {
    const payload = req.body;
    const validation = validatePaymentWebhook(payload);
    if (!validation.valid) {
      return res.status(400).json({ success: false, message: validation.message });
    }

    const { payment_hash, paid } = payload;
    const payment = paymentQueries.getByHash.get(payment_hash);
    
    if (payment && paid) {
      const paidAt = new Date().toISOString();
      paymentQueries.updateStatus.run('paid', paidAt, payment_hash);
    }

    res.json({ success: true });
  } catch (err) {
    console.error('webhook error:', err);
    res.status(500).json({ success: false, message: 'Webhook processing failed' });
  }
}

function listPayments(req, res) {
  try {
    const rows = paymentQueries.getAll.all();
    const payments = rows.map((row) => ({
      id: row.id,
      productId: String(row.product_id),
      paymentHash: row.payment_hash,
      invoice: row.invoice,
      amount: row.amount,
      status: row.status,
      splits: JSON.parse(row.splits),
      createdAt: row.created_at,
      paidAt: row.paid_at,
    }));
    res.json({ success: true, data: payments });
  } catch (err) {
    console.error('Error listing payments:', err);
    res.status(500).json({ success: false, message: 'Error loading payments' });
  }
}

function seedDemoPayments() {
  try {
    // Verificar si ya hay pagos
    const existing = paymentQueries.getAll.all();
    if (existing.length > 0) {
      console.log('✅ Pagos ya existen en DB');
      return;
    }

    const now = new Date();
    const demoPayments = [
      {
        productId: 1,
        paymentHash: 'demo_hash_001',
        invoice: 'lnbc5000n1demo001',
        amount: 500,
        status: 'paid',
        splits: { Kevin: 40, Daniela: 30, Aracely: 30 },
        createdAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        paidAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        productId: 3,
        paymentHash: 'demo_hash_002',
        invoice: 'lnbc10000n1demo002',
        amount: 1000,
        status: 'paid',
        splits: { Kevin: 34, Daniela: 33, Aracely: 33 },
        createdAt: new Date(now.getTime() - 4 * 24 * 60 * 60 * 1000).toISOString(),
        paidAt: new Date(now.getTime() - 4 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        productId: 1,
        paymentHash: 'demo_hash_003',
        invoice: 'lnbc5000n1demo003',
        amount: 500,
        status: 'paid',
        splits: { Kevin: 40, Daniela: 30, Aracely: 30 },
        createdAt: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        paidAt: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        productId: 2,
        paymentHash: 'demo_hash_004',
        invoice: 'lnbc15000n1demo004',
        amount: 1500,
        status: 'paid',
        splits: { Kevin: 50, Daniela: 25, Aracely: 25 },
        createdAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        paidAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        productId: 3,
        paymentHash: 'demo_hash_005',
        invoice: 'lnbc10000n1demo005',
        amount: 1000,
        status: 'paid',
        splits: { Kevin: 34, Daniela: 33, Aracely: 33 },
        createdAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        paidAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        productId: 1,
        paymentHash: 'demo_hash_006',
        invoice: 'lnbc5000n1demo006',
        amount: 500,
        status: 'paid',
        splits: { Kevin: 40, Daniela: 30, Aracely: 30 },
        createdAt: new Date(now.getTime() - 12 * 60 * 60 * 1000).toISOString(),
        paidAt: new Date(now.getTime() - 12 * 60 * 60 * 1000).toISOString(),
      },
      {
        productId: 2,
        paymentHash: 'demo_hash_007',
        invoice: 'lnbc15000n1demo007',
        amount: 1500,
        status: 'paid',
        splits: { Kevin: 50, Daniela: 25, Aracely: 25 },
        createdAt: new Date(now.getTime() - 6 * 60 * 60 * 1000).toISOString(),
        paidAt: new Date(now.getTime() - 6 * 60 * 60 * 1000).toISOString(),
      },
      {
        productId: 3,
        paymentHash: 'demo_hash_008',
        invoice: 'lnbc10000n1demo008',
        amount: 1000,
        status: 'pending',
        splits: { Kevin: 34, Daniela: 33, Aracely: 33 },
        createdAt: new Date(now.getTime() - 1 * 60 * 60 * 1000).toISOString(),
        paidAt: null,
      },
    ];

    demoPayments.forEach((p) => {
      paymentQueries.create.run(
        p.productId,
        p.paymentHash,
        p.invoice,
        p.amount,
        p.status,
        JSON.stringify(p.splits),
        p.createdAt
      );
      
      if (p.paidAt) {
        paymentQueries.updateStatus.run(p.status, p.paidAt, p.paymentHash);
      }
    });

    console.log('✅ Pagos demo creados en DB');
  } catch (err) {
    console.error('Error seeding payments:', err);
  }
}

module.exports = {
  createPayment,
  checkPayment,
  handleWebhook,
  listPayments,
  seedDemoPayments,
};
