const redis = require('redis');

const redisClient = redis.createClient({
    socket: {
        host: '127.0.0.1',
        port: 6379
    }
});

redisClient.on('error', (err) => {
    console.error('Redis Client Error:', err);
});

(async () => {
    try {
        await redisClient.connect();
        console.log('Berhasil terhubung ke Redis!');
    } catch (error) {
        console.error('Gagal terhubung ke Redis:', error);
    }
})();

module.exports = redisClient;