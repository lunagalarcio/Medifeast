import { Router } from 'express';
import { RecipeController } from '../controllers/recipesController';

const router = Router();

router.get('/recipes', RecipeController.getAll as any);
router.get('/recipes/:id', RecipeController.getById as any);

export default router;