import express from 'express';
import { FormController } from '../controllers/formController';

const router = express.Router();

router.post('/', FormController.saveForm as any);
router.get('/:userId', FormController.getForm as any);

export default router;
