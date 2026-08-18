const express = require('express');
const membershipController = require('../controllers/membershipController');
const asyncHandler = require('../utils/asyncHandler');
const { verifyToken, checkRole } = require('../middlewares/authMiddleware');
const { idParam, membershipValidator, membershipUpdateValidator } = require('../middlewares/validators');

const router = express.Router();
router.use(verifyToken);
router.get('/', asyncHandler(membershipController.getAll));
router.get('/:id', idParam, asyncHandler(membershipController.getById));
router.post('/', checkRole('admin'), membershipValidator, asyncHandler(membershipController.create));
router.put('/:id', idParam, checkRole('admin'), membershipUpdateValidator, asyncHandler(membershipController.update));
router.delete('/:id', idParam, checkRole('admin'), asyncHandler(membershipController.remove));

module.exports = router;
