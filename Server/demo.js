// Runs the server with a temporary MongoDB. Everything is deleted when it stops.
const { MongoMemoryServer } = require('mongodb-memory-server');

process.env.CORS_ALLOWED_ORIGINS ||= 'http://localhost:5500';
const start = require('./index');

MongoMemoryServer.create()
    .then((mongo) => start(mongo.getUri('nexisa')))
    .catch((error) => {
        console.error(error.message);
        process.exit(1);
    });
