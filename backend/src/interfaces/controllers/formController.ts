import { Request, Response } from 'express';
import { FormUser } from '../../application/usecases/FormUser';
import { getFilteredRecipes } from '../../application/usecases/GetRecipes';
import { UserFormRepository } from '../../infrastructure/repositories/UserFormRepository';

export const FormController = {
  async saveForm(req: Request, res: Response) {
    const { userId, edad, peso, altura, genero, enfermedad, actividadFisica } = req.body;

    try {
      await FormUser({ userId, edad, peso, altura, genero, enfermedad, actividadFisica });

      const recetasRecomendadas = await getFilteredRecipes({ condicion: enfermedad });

      res.status(201).json({ message: 'Formulario guardado correctamente', recetasRecomendadas });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  },

  async getForm(req: Request, res: Response) {
    const { userId } = req.params;
    try {
      const form = await UserFormRepository.findByUserId(Number(userId));
      if (!form) {
        return res.status(404).json({ error: 'Formulario no encontrado' });
      }
      res.status(200).json(form);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }
};
