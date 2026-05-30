import { Request, Response } from 'express';
import { pool } from '../../infrastructure/shared/database';

export const SymptomController = {
  async log(req: Request, res: Response) {
    const { userId, mealTrackingId, recipeId, symptom, intensity, timeAfterEating, notes, date } = req.body;
    if (!userId || !recipeId || !symptom) {
      return res.status(400).json({ error: 'Faltan campos requeridos' });
    }

    try {
      const result = await pool.query(
        `INSERT INTO symptom_logs (user_id, meal_tracking_id, recipe_id, symptom, intensity, time_after_eating, notes, tracking_date)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
        [userId, mealTrackingId || null, recipeId, symptom, intensity || null, timeAfterEating || null, notes || null, date || new Date().toISOString().split('T')[0]]
      );
      res.status(201).json({ id: result.rows[0].id, message: 'Malestar registrado' });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  },

  async getByUser(req: Request, res: Response) {
    const { userId } = req.params;
    const date = req.query.date as string;

    try {
      let query = `SELECT sl.*, r.titulo AS recipe_titulo
                   FROM symptom_logs sl
                   JOIN recipes r ON r.id = sl.recipe_id
                   WHERE sl.user_id = $1`;
      const params: any[] = [userId];

      if (date) {
        query += ' AND sl.tracking_date = $2 ORDER BY sl.created_at';
        params.push(date);
      } else {
        query += ' ORDER BY sl.tracking_date DESC, sl.created_at';
      }

      const result = await pool.query(query, params);
      res.status(200).json(result.rows);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  },

  async getByMeal(req: Request, res: Response) {
    const { mealTrackingId } = req.params;

    try {
      const result = await pool.query(
        'SELECT * FROM symptom_logs WHERE meal_tracking_id = $1 ORDER BY created_at',
        [mealTrackingId]
      );
      res.status(200).json(result.rows);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  },
};
