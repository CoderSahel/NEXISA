const Contact = require('../models/Contact');
const { checkContact } = require('../validation');

exports.createContact = async (req, res) => {
    const { values, errors, ok } = checkContact(req.body);
    if (!ok) {
        return res.status(400).json({ success: false, message: 'Please correct the form.', errors });
    }

    await Contact.create(values);
    return res.status(201).json({ success: true, message: 'Your message has been received.' });
};
