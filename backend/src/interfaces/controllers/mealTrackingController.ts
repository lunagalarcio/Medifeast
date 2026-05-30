import { Request, Response } from 'express';
import { pool } from '../../infrastructure/shared/database';

export const MealTrackingController = {
  async track(req: Request, res: Response) {
    const { userId, recipeId, mealType, date, status, percentage } = req.body;
    if (!userId || !recipeId || !mealType || !status) {
      return res.status(400).json({ error: 'Faltan campos requeridos' });
    }

    try {
      const result = await pool.query(
        `INSERT INTO meal_tracking (user_id, recipe_id, meal_type, tracking_date, status, percentage)
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
        [userId, recipeId, mealType, date || new Date().toISOString().split('T')[0], status, percentage || null]
      );
      res.status(201).json({ id: result.rows[0].id, message: 'Comida registrada' });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  },

  async getByUser(req: Request, res: Response) {
    const { userId } = req.params;
    const date = req.query.date as string;

    try {
      let query = `SELECT mt.*, r.titulo AS recipe_titulo, r.imagen_url AS recipe_imagen_url
                   FROM meal_tracking mt
                   JOIN recipes r ON r.id = mt.recipe_id
                   WHERE mt.user_id = $1`;
      const params: any[] = [userId];

      if (date) {
        query += ' AND mt.tracking_date = $2 ORDER BY mt.tracking_time';
        params.push(date);
      } else {
        query += ' ORDER BY mt.tracking_date DESC, mt.tracking_time';
      }

      const result = await pool.query(query, params);
      res.status(200).json(result.rows);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  },

  async update(req: Request, res: Response) {
    const { id } = req.params;
    const { status, percentage } = req.body;

    try {
      const result = await pool.query(
        'UPDATE meal_tracking SET status = $1, percentage = COALESCE($2, percentage) WHERE id = $3',
        [status, percentage, id]
      );
      if (result.rowCount === 0) return res.status(404).json({ error: 'Registro no encontrado' });
      res.status(200).json({ message: 'Actualizado' });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  },

  async getComplianceStats(req: Request, res: Response) {
    const { userId } = req.params;
    const startDate = req.query.start as string;
    const endDate = req.query.end as string;

    try {
      let query = `SELECT
                    COUNT(*) AS total,
                    COUNT(*) FILTER (WHERE status = 'completed') AS completed,
                    COUNT(*) FILTER (WHERE status = 'partial') AS partial,
                    COUNT(*) FILTER (WHERE status = 'skipped') AS skipped
                   FROM meal_tracking WHERE user_id = $1`;
      const params: any[] = [userId];

      if (startDate) { params.push(startDate); query += ` AND tracking_date >= $${params.length}`; }
      if (endDate) { params.push(endDate); query += ` AND tracking_date <= $${params.length}`; }

      const result = await pool.query(query, params);
      const row = result.rows[0];
      const total = parseInt(row.total) || 0;
      res.status(200).json({
        total,
        completed: parseInt(row.completed) || 0,
        partial: parseInt(row.partial) || 0,
        skipped: parseInt(row.skipped) || 0,
        percentage: total > 0 ? Math.round(((parseInt(row.completed) + parseInt(row.partial) * 0.5) / total) * 100) : 0,
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  },
};
