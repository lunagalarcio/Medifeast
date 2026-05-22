import { Router } from 'express';
import { MenuController } from '../controllers/menuController';

const router = Router();

router.post('/menu/init', MenuController.initWeek as any);
router.get('/menu/:userId', MenuController.getMenu as any);
router.post('/menu', MenuController.upsert as any);
router.put('/menu/replace', MenuController.replace as any);
router.put('/menu/toggle-served', MenuController.toggleServed as any);
router.get('/menu/:userId/compliance', MenuController.getCompliance as any);

export default router;
