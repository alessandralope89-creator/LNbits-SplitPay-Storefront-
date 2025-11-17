const express = require('express');
const router = express.Router();
const { paymentQueries } = require('../db');

// Esta función será inyectada desde server.js
let io = null;

function setIO(socketIO) {
  io = socketIO;
}

// Webhook de LNbits para notificaciones de pagos
router.post('/lnbits', (req, res) => {
  try {
    console.log('📥 Webhook recibido de LNbits:', req.body);

    const { payment_hash, paid, amount } = req.body;

    if (paid && payment_hash) {
      console.log(`✅ Pago confirmado: ${payment_hash} - ${amount} sats`);

      // Actualizar el estado del pago en la base de datos
      const payment = paymentQueries.getByHash.get(payment_hash);
      if (payment) {
        const paidAt = new Date().toISOString();
        paymentQueries.updateStatus.run('paid', paidAt, payment_hash);
        console.log(`💾 Pago actualizado en base de datos: ${payment_hash}`);
      } else {
        console.warn(`⚠️ Pago no encontrado en base de datos: ${payment_hash}`);
      }

      // Emitir evento WebSocket a todos los clientes conectados
      if (io) {
        io.emit('payment-confirmed', {
          paymentHash: payment_hash,
          amount: amount,
          timestamp: new Date().toISOString(),
        });
        console.log('🔔 Notificación enviada a clientes WebSocket');
      }
    }

    res.status(200).json({ success: true, message: 'Webhook procesado' });
  } catch (error) {
    console.error('❌ Error procesando webhook:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = { router, setIO };
