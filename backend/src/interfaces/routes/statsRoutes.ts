import { Router } from 'express';
import { StatsController } from '../controllers/statsController';

const router = Router();

router.get('/stats/:userId', StatsController.getAll as any);
router.get('/stats/:userId/weekly', StatsController.getWeeklyStats as any);
router.get('/stats/:userId/symptoms', StatsController.getSymptomsStats as any);
router.get('/stats/:userId/streaks', StatsController.getStreaks as any);
router.get('/stats/:userId/favorites', StatsController.getFavoritesStats as any);
router.get('/stats/:userId/progress', StatsController.getOverallProgress as any);

export default router;
