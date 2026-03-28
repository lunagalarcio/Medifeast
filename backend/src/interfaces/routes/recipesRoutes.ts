import { Router } from 'express';
import { RecipeController } from '../controllers/recipesController';

const router = Router();

router.get('/recipes', RecipeController.getAll);

export default router;