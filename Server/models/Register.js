const mongoose = require('mongoose');

const registerSchema = new mongoose.Schema({
    fullName:{
        type: String,
        required: true
    },

    department: {
        type: String,
        required: true
    },

    email: {
        type: String,
        required: true,
        unique: true, // one application per email until the old one expires
    },

    yop: {
        type: Number,
        required: true
    },

    domain:{
        type: String,
        required: true
    },

    driveLink: {
        type: String,
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now,
        expires: 60 * 60 * 24 * 90, // MongoDB deletes the application after 90 days
    },
})

module.exports = mongoose.model('Register', registerSchema);
