const express = require('express');
const bookingController = require('../controllers/bookingController');
const asyncHandler = require('../utils/asyncHandler');
const { verifyToken } = require('../middlewares/authMiddleware');
const { idParam, bookingValidator, bookingUpdateValidator } = require('../middlewares/validators');

const router = express.Router();
router.use(verifyToken);
router.get('/', asyncHandler(bookingController.getAll));
router.get('/:id', idParam, asyncHandler(bookingController.getById));
router.post('/', bookingValidator, asyncHandler(bookingController.create));
router.put('/:id', idParam, bookingUpdateValidator, asyncHandler(bookingController.update));
router.delete('/:id', idParam, asyncHandler(bookingController.remove));

module.exports = router;
