const express = require('express');
const router = express.Router();
const { createRegister } = require('../controllers/registerControllers');

router.post('/create-register', (req, res, next) => createRegister(req, res).catch(next));

module.exports = router;
