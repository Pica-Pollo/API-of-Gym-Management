const express = require('express');
const classController = require('../controllers/classController');
const asyncHandler = require('../utils/asyncHandler');
const { verifyToken, checkRole } = require('../middlewares/authMiddleware');
const { idParam, classValidator, classUpdateValidator } = require('../middlewares/validators');

const router = express.Router();
router.get('/', asyncHandler(classController.getAll));
router.get('/:id', idParam, asyncHandler(classController.getById));
router.use(verifyToken, checkRole('admin'));
router.post('/', classValidator, asyncHandler(classController.create));
router.put('/:id', idParam, classUpdateValidator, asyncHandler(classController.update));
router.delete('/:id', idParam, asyncHandler(classController.remove));

module.exports = router;
