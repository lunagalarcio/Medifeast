import { Router } from 'express';
import { MealTrackingController } from '../controllers/mealTrackingController';

const router = Router();

router.post('/meals/track', MealTrackingController.track as any);
router.get('/meals/track/:userId', MealTrackingController.getByUser as any);
router.put('/meals/track/:id', MealTrackingController.update as any);
router.get('/meals/track/:userId/compliance', MealTrackingController.getComplianceStats as any);

export default router;
