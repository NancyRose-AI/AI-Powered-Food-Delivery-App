const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');

router.get('/db', async (req, res) => {
  try {
    if (mongoose.connection.readyState === 1) {
      res.status(200).json({ mongodb: 'connected' });
    } else {
      res.status(500).json({ mongodb: 'failed', error: 'Database not connected' });
    }
  } catch (error) {
    res.status(500).json({ mongodb: 'failed', error: error.message });
  }
});

module.exports = router;
