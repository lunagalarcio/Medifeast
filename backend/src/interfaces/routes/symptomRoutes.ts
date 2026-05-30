import { Router } from 'express';
import { SymptomController } from '../controllers/symptomController';

const router = Router();

router.post('/symptoms', SymptomController.log as any);
router.get('/symptoms/:userId', SymptomController.getByUser as any);
router.get('/symptoms/meal/:mealTrackingId', SymptomController.getByMeal as any);

export default router;
