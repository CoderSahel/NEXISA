require('dotenv').config({ quiet: true });

const createApp = require('./app');
const connectDB = require('./config/database');

const list = (value = '') => value.split(',').map((item) => item.trim().replace(/\/$/, '')).filter(Boolean);

const start = async (uri = process.env.MONGO_URI) => {
    if (!uri) throw new Error('MONGO_URI is not set. Copy .env.example to .env, or use "npm run demo".');
    await connectDB(uri);
    const app = createApp({
        allowedOrigins: list(process.env.CORS_ALLOWED_ORIGINS),
        trustProxy: Number(process.env.TRUST_PROXY) || 0,
    });
    const port = process.env.PORT || 5000;
    app.listen(port, () => console.log(`Listening on port ${port}`));
};

module.exports = start;

if (require.main === module) {
    start().catch((error) => {
        console.error(`Could not start: ${error.message}`);
        process.exit(1);
    });
}
