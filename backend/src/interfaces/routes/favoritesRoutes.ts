import { Router } from 'express';
import { FavoritesController } from '../controllers/favoritesController';

const router = Router();

router.post('/favorites', FavoritesController.add);
router.delete('/favorites/:userId/:recipeId', FavoritesController.remove);
router.get('/favorites/:userId', FavoritesController.getByUser);

export default router;