require('dotenv').config();
const axios = require('axios');

const BASE_URL = 'http://localhost:3000';

const measureTime = async (fn) => {
  const start = Date.now();
  await fn();
  const end = Date.now();
  return end - start;
};

const runPerfTest = async () => {
 
  await axios.post(`${BASE_URL}/api/auth/register`, {
    email: "customer@example.com",
    password: "password",
    name: "Customer"
  });
  const loginRes = await axios.post(`${BASE_URL}/api/auth/login`, {
    email: "customer@example.com",
    password: "password"
  });
  const customerToken = loginRes.data.token;

  const customerHeaders = { Authorization: `Bearer ${customerToken}` };

  console.log('Testing categories (no cache initially):');
  const noCacheTime = await measureTime(async () => {
    const responses = await Promise.all([
      axios.get(`${BASE_URL}/api/customer/categories`, { headers: customerHeaders }),
      axios.get(`${BASE_URL}/api/customer/categories`, { headers: customerHeaders }),
      axios.get(`${BASE_URL}/api/customer/categories`, { headers: customerHeaders }),
    ]);
  });
  console.log(`Time for 3 requests: ${noCacheTime} ms`);

  console.log('Testing categories (with cache):');
  const cacheTime = await measureTime(async () => {
    const responses = await Promise.all([
      axios.get(`${BASE_URL}/api/customer/categories`, { headers: customerHeaders }),
      axios.get(`${BASE_URL}/api/customer/categories`, { headers: customerHeaders }),
      axios.get(`${BASE_URL}/api/customer/categories`, { headers: customerHeaders }),
    ]);
  });
  console.log(`Time for 3 requests: ${cacheTime} ms`);

  console.log(`Performance improvement: ${((noCacheTime - cacheTime) / noCacheTime * 100).toFixed(2)}%`);
};

runPerfTest().catch(console.error);
