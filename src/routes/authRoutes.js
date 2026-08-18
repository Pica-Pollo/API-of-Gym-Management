const express = require('express');
const authController = require('../controllers/authController');
const asyncHandler = require('../utils/asyncHandler');
const { registerValidator, loginValidator } = require('../middlewares/validators');

const router = express.Router();
router.post('/register', registerValidator, asyncHandler(authController.register));
router.post('/login', loginValidator, asyncHandler(authController.login));

module.exports = router;
