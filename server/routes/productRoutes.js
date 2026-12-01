import express from 'express';
import {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
} from '../controllers/productControllers.js';
import validate from '../middlewares/validateMiddleware.js';
import { productSchema } from '../validations/productValidation.js';
import { protect } from '../middlewares/authMiddleware.js';
import { authorizeRoles } from '../middlewares/roleMiddleware.js';


const router = express.Router();


router.get('/', getAllProducts);
router.post('/', protect, authorizeRoles('creator', 'admin'), validate(productSchema), createProduct);


router.get('/:id', getProductById);
router.put('/:id', protect, authorizeRoles('creator', 'admin'), validate(productSchema), updateProduct);
router.delete('/:id', protect, authorizeRoles('admin'), deleteProduct);


export default router;