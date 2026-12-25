const mongoose = require('mongoose');
const Contact = require('../models/Contact');
const Register = require('../models/Register');

const connectDB = async (uri) => {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
    // Wait for the indexes: one of them is what stops duplicate applications.
    await Promise.all([Contact.init(), Register.init()]);
};

module.exports = connectDB;
