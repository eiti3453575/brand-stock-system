import express from 'express';
import {
  getAllBrands,
  getBrandById,
  createBrand,
  updateBrand,
  deleteBrand
} from '../controllers/brandControllers.js';
import validate from '../middlewares/validateMiddleware.js';
import { brandSchema } from '../validations/brandValidation.js';
import { protect } from '../middlewares/authMiddleware.js';
import { authorizeRoles } from '../middlewares/roleMiddleware.js';


const router = express.Router();


router.get('/', getAllBrands);
router.post('/', protect, authorizeRoles('creator', 'admin'), validate(brandSchema), createBrand);


router.get('/:id', getBrandById);
router.put('/:id', protect, authorizeRoles('creator', 'admin'), validate(brandSchema), updateBrand);
router.delete('/:id', protect, authorizeRoles('admin'), deleteBrand);


export default router;