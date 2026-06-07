const axios = require('axios');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
require('dotenv').config();

async function run() {
  const userId = '6a252616b4190f293c654e85';
  const orderId = '6a2532dfce540dde38566f61';
  
  // Generate a mock JWT token with sub instead of id
  const token = jwt.sign({ sub: userId, roles: ['user'] }, process.env.JWT_SECRET || 'dev_jwt_secret_change_in_production');
  console.log('Generated token:', token);

  const client = axios.create({
    baseURL: 'http://127.0.0.1:4000/api',
    headers: { Authorization: `Bearer ${token}` }
  });

  try {
    const trackRes = await client.get(`/user/orders/${orderId}/tracking`);
    console.log('Tracking API response:', trackRes.data);
  } catch (err) {
    console.error('Tracking API failed:', err.response ? err.response.status : err.message, err.response ? err.response.data : '');
  }

  try {
    const etaRes = await client.get(`/user/orders/${orderId}/eta`);
    console.log('ETA API response:', etaRes.data);
  } catch (err) {
    console.error('ETA API failed:', err.response ? err.response.status : err.message, err.response ? err.response.data : '');
  }
}

run().catch(console.error);
