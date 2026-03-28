import { Request, Response } from 'express';
import { getFilteredRecipes } from '../../application/usecases/GetRecipes';

export const RecipeController = {
  async getAll(req: Request, res: Response) {
    try {
      // Obtener filtros desde la query
      const { categoria, condicion, tipo_dieta } = req.query;
      const filters: any = {};
      if (categoria) filters.categoria = categoria;
      if (condicion) filters.condicion = condicion;
      if (tipo_dieta) filters.tipo_dieta = tipo_dieta;
      const recipes = await getFilteredRecipes(filters);
      res.status(200).json(recipes);
    } catch (err: any) {
      console.error('🔴 Error al obtener recetas:', err.message);
      res.status(500).json({ error: 'Error al obtener recetas' });
    }
  }
};

