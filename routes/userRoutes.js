const express = require('express');
const userController = require('../controllers/userController');
const asyncHandler = require('../utils/asyncHandler');
const { verifyToken, checkRole } = require('../middlewares/authMiddleware');
const { idParam, userUpdateValidator } = require('../middlewares/validators');

const router = express.Router();
router.use(verifyToken);
router.get('/', checkRole('admin'), asyncHandler(userController.getAll));
router.get('/:id', idParam, asyncHandler(userController.getById));
router.put('/:id', idParam, userUpdateValidator, asyncHandler(userController.update));
router.delete('/:id', idParam, checkRole('admin'), asyncHandler(userController.remove));

module.exports = router;
