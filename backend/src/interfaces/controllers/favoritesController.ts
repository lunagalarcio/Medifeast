import { Request, Response } from 'express';
import { pool } from '../../infrastructure/shared/database';

export const FavoritesController = {
  async add(req: Request, res: Response) {
    const { userId, recipeId } = req.body;
    try {
      await pool.query(
        'INSERT INTO user_favorites (user_id, recipe_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
        [userId, recipeId]
      );
      res.status(201).json({ message: 'Favorito agregado' });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  },

  async remove(req: Request, res: Response) {
    const { userId, recipeId } = req.params;
    try {
      await pool.query('DELETE FROM user_favorites WHERE user_id = $1 AND recipe_id = $2', [userId, recipeId]);
      res.status(200).json({ message: 'Favorito eliminado' });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  },

  async getByUser(req: Request, res: Response) {
    const { userId } = req.params;
    try {
      const result = await pool.query(
        `SELECT r.* FROM recipes r
         JOIN user_favorites f ON f.recipe_id = r.id
         WHERE f.user_id = $1`,
        [userId]
      );
      res.status(200).json(result.rows);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  },
};