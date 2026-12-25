const express = require('express');
const router = express.Router();
const { createContact } = require('../controllers/contactControllers');

router.post('/create-contact', (req, res, next) => createContact(req, res).catch(next));

module.exports = router;
