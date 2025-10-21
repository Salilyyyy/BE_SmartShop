const redis = require('redis');

const client = redis.createClient();
client.on('error', (err) => console.error('Redis Client Error', err));

const cache = {
  async get(key) {
    return new Promise((resolve, reject) => {
      client.get(key, (err, data) => {
        if (err) reject(err);
        else resolve(data);
      });
    });
  },
  async set(key, value, ttl = 300) { 
    return new Promise((resolve, reject) => {
      client.setex(key, ttl, JSON.stringify(value), (err, reply) => {
        if (err) reject(err);
        else resolve(reply);
      });
    });
  },
  async del(pattern) {
    const keys = await this.keys(pattern);
    if (keys.length > 0) {
      await Promise.all(keys.map(key => this.delOne(key)));
    }
  },
  async delOne(key) {
    return new Promise((resolve, reject) => {
      client.del(key, (err, reply) => {
        if (err) reject(err);
        else resolve(reply);
      });
    });
  },
  async keys(pattern) {
    return new Promise((resolve, reject) => {
      client.keys(pattern, (err, keys) => {
        if (err) reject(err);
        else resolve(keys);
      });
    });
  },
};

client.connect();

module.exports = cache;
