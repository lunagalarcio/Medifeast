import { Request, Response } from 'express';
import { FormUser } from '../../application/usecases/FormUser';

export const FormController = {
  async saveForm(req: Request, res: Response) {
    const { userId, edad, peso, altura, genero, enfermedad, actividadFisica } = req.body;

    console.log('🟡 Paso 1 - Datos recibidos:', {
      userId, edad, peso, altura, genero, enfermedad, actividadFisica
    });

    try {
      console.log('🟡 Paso 2 - Llamando a FormUser...');
  await FormUser({ userId, edad, peso, altura, genero, enfermedad, actividadFisica });

  // Obtener recetas recomendadas según la enfermedad (condición)
  const { getFilteredRecipes } = require('./recipesController');
  const { getFilteredRecipes: getRecipesUsecase } = require('../../application/usecases/GetRecipes');
  const recetasRecomendadas = await getRecipesUsecase({ condicion: enfermedad });

  console.log('🟢 Paso 5 - Formulario guardado correctamente');
  res.status(201).json({ message: 'Formulario guardado correctamente', recetasRecomendadas });
    } catch (err: any) {
      console.error('🔴 Paso X - Error atrapado en saveForm:', err.message);
      res.status(400).json({ error: err.message });
    }
  }
};
