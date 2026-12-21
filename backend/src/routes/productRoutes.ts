import { Router } from 'express';
import { ProductController } from '../controllers/ProductController.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

export function createProductRouter(controller: ProductController): Router {
  const router = Router();

  router.get('/', asyncHandler(controller.list));
  router.get('/:id', asyncHandler(controller.getById));
  router.post('/', asyncHandler(controller.create));
  router.put('/:id', asyncHandler(controller.update));
  router.delete('/:id', asyncHandler(controller.remove));

  return router;
}