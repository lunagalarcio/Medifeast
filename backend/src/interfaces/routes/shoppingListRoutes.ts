import { Router } from 'express';
import { ShoppingListController } from '../controllers/shoppingListController';

const router = Router();

router.post('/shopping/generate', ShoppingListController.autoGenerate as any);
router.get('/shopping/:userId', ShoppingListController.getList as any);
router.put('/shopping/toggle', ShoppingListController.togglePurchased as any);
router.put('/shopping/item', ShoppingListController.updateItem as any);
router.delete('/shopping/item/:id', ShoppingListController.deleteItem as any);

export default router;
