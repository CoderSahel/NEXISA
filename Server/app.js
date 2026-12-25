const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');
const mongoose = require('mongoose');

const contactRoutes = require('./routes/contactRoutes');
const registerRoutes = require('./routes/registerRoutes');

const createApp = ({ allowedOrigins = [], trustProxy = 0, submissionsPerHour = 10 } = {}) => {
    const app = express();
    app.set('trust proxy', trustProxy);
    app.use(helmet());
    app.use(cors({ origin: allowedOrigins, methods: ['POST'] }));

    app.get('/healthz', (req, res) => {
        const connected = mongoose.connection.readyState === mongoose.ConnectionStates.connected;
        res.status(connected ? 200 : 503).json({ success: connected });
    });

    app.use(
        '/api',
        rateLimit({
            windowMs: 60 * 60 * 1000,
            limit: submissionsPerHour,
            standardHeaders: 'draft-7',
            legacyHeaders: false,
            // Only count forms that were saved or refused as duplicates, not typing mistakes.
            requestWasSuccessful: (req, res) => res.statusCode !== 400,
            skipFailedRequests: true,
            message: { success: false, message: 'Too many submissions. Please try again in an hour.' },
        }),
        express.json({ limit: '20kb' }),
    );
    app.use('/api/contact', contactRoutes);
    app.use('/api/register', registerRoutes);

    app.use((req, res) => res.status(404).json({ success: false, message: 'Not found.' }));

    app.use((error, req, res, next) => {
        if (res.headersSent) return next(error);
        if (error.status >= 400 && error.status < 500) {
            return res.status(error.status).json({ success: false, message: 'The request could not be read.' });
        }
        // Not the whole error: a database error can contain what the visitor typed.
        console.error(`${req.method} ${req.path} failed: ${error.name} ${error.code ?? ''}`);
        return res.status(500).json({ success: false, message: 'Something went wrong. Nothing was saved.' });
    });

    return app;
};

module.exports = createApp;
