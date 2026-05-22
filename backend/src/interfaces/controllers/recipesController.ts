import { Request, Response } from 'express';
import { getFilteredRecipes, getAllRecipes } from '../../application/usecases/GetRecipes';

export const RecipeController = {
  async getAll(req: Request, res: Response) {
    try {
      const { categoria, condicion, tipo_dieta } = req.query;
      const filters: any = {};
      if (categoria) filters.categoria = categoria;
      if (condicion) filters.condicion = condicion;
      if (tipo_dieta) filters.tipo_dieta = tipo_dieta;

      const recipes = filters.categoria || filters.condicion || filters.tipo_dieta
        ? await getFilteredRecipes(filters)
        : await getAllRecipes();

      res.status(200).json(recipes);
    } catch (err: any) {
      res.status(500).json({ error: 'Error al obtener recetas' });
    }
  },

  async getById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const recipes = await getFilteredRecipes({ id: Number(id) } as any);
      if (recipes.length === 0) {
        return res.status(404).json({ error: 'Receta no encontrada' });
      }
      res.status(200).json(recipes[0]);
    } catch (err: any) {
      res.status(500).json({ error: 'Error al obtener receta' });
    }
  }
};