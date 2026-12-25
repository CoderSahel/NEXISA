const Register = require('../models/Register');
const { checkRegister } = require('../validation');

const DUPLICATE_KEY = 11000;

exports.createRegister = async (req, res) => {
    const { values, errors, ok } = checkRegister(req.body);
    if (!ok) {
        return res.status(400).json({ success: false, message: 'Please correct the form.', errors });
    }

    try {
        await Register.create(values);
    } catch (error) {
        if (error.code !== DUPLICATE_KEY) throw error;
        return res.status(409).json({
            success: false,
            message: 'This email has already applied. You can apply again 90 days after your last application.',
        });
    }
    return res.status(201).json({ success: true, message: 'Your application has been received.' });
};
