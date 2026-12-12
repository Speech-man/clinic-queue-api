
const express = require('express');

const {
  getServices,
  getServiceById,
  createService,
  updateService,
  deactivateService,
} = require('../controllers/serviceController');

const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// Public routes
router.get('/', getServices);
router.get('/:id', getServiceById);

// Admin-only routes
router.post('/', protect, authorize('admin'), createService);
router.patch('/:id', protect, authorize('admin'), updateService);
router.patch('/:id/deactivate', protect, authorize('admin'), deactivateService);

module.exports = router;
