import express from 'express';
import { FormController } from '../controllers/formController';

const router = express.Router();

// Ruta para guardar el formulario del usuario
router.post('/', FormController.saveForm);

export default router;
