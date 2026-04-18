const Redis = require('ioredis');

const redis = new Redis(process.env.REDIS_URL);

redis.on('error', (err) => console.error('Redis error:', err));
redis.on('connect', () => console.log('Redis connected'));

// Acquire a lock for a slot (prevents double booking)
const acquireSlotLock = async (slotId, ttlSeconds = 60) => {
  const key = `slot:lock:${slotId}`;
  const result = await redis.set(key, '1', 'EX', ttlSeconds, 'NX');
  return result === 'OK'; // true = lock acquired
};

const releaseSlotLock = async (slotId) => {
  await redis.del(`slot:lock:${slotId}`);
};

module.exports = { redis, acquireSlotLock, releaseSlotLock };
