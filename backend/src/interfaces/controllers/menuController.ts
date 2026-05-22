import { Request, Response } from 'express';
import { WeeklyMenuRepository } from '../../infrastructure/repositories/WeeklyMenuRepository';
import { pool } from '../../infrastructure/shared/database';

function getWeekStart(date: Date): string {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  return d.toISOString().split('T')[0];
}

const MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snack'];
const DAYS = [0, 1, 2, 3, 4, 5, 6];

export const MenuController = {
  async initWeek(req: Request, res: Response) {
    const { userId } = req.body;
    if (!userId) return res.status(400).json({ error: 'userId requerido' });

    try {
      const formResult = await pool.query('SELECT enfermedad FROM user_forms WHERE user_id = $1', [userId]);
      const condicion = formResult.rows[0]?.enfermedad || 'ninguna';

      await WeeklyMenuRepository.deleteUserWeek(userId, getWeekStart(new Date()));

      const weekStart = getWeekStart(new Date());
      const entries: any[] = [];

      for (const day of DAYS) {
        for (const meal of MEAL_TYPES) {
          const catMap: Record<string, string> = {
            breakfast: 'desayuno', lunch: 'almuerzo', dinner: 'cena', snack: 'snack',
          };
          const recetas = await pool.query(
            `SELECT id FROM recipes
             WHERE categoria = $1 AND (condicion = $2 OR condicion = 'general' OR condicion IS NULL)
             ORDER BY RANDOM() LIMIT 1`,
            [catMap[meal], condicion]
          );
          if (recetas.rows[0]) {
            const id = await WeeklyMenuRepository.upsert(userId, weekStart, day, meal, recetas.rows[0].id);
            entries.push({ id, day_of_week: day, meal_type: meal, recipe_id: recetas.rows[0].id });
          }
        }
      }

      res.status(201).json({ message: 'Menú semanal generado', weekStart, entries });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  },

  async getMenu(req: Request, res: Response) {
    const { userId } = req.params;
    const weekStart = (req.query.weekStart as string) || getWeekStart(new Date());

    try {
      const entries = await WeeklyMenuRepository.findByUserAndWeek(Number(userId), weekStart);
      res.status(200).json(entries);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  },

  async upsert(req: Request, res: Response) {
    const { userId, weekStart, dayOfWeek, mealType, recipeId } = req.body;
    if (!userId || dayOfWeek === undefined || !mealType || !recipeId) {
      return res.status(400).json({ error: 'Faltan campos requeridos' });
    }

    try {
      const ws = weekStart || getWeekStart(new Date());
      const id = await WeeklyMenuRepository.upsert(userId, ws, dayOfWeek, mealType, recipeId);
      res.status(200).json({ id, message: 'Menú actualizado' });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  },

  async replace(req: Request, res: Response) {
    const { id, recipeId } = req.body;
    if (!id || !recipeId) return res.status(400).json({ error: 'id y recipeId requeridos' });

    try {
      const result = await pool.query(
        'UPDATE weekly_menus SET recipe_id = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
        [recipeId, id]
      );
      if (result.rowCount === 0) return res.status(404).json({ error: 'Entrada no encontrada' });
      res.status(200).json({ message: 'Receta reemplazada' });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  },

  async toggleServed(req: Request, res: Response) {
    const { id, served } = req.body;
    if (!id || served === undefined) return res.status(400).json({ error: 'id y served requeridos' });

    try {
      await WeeklyMenuRepository.toggleServed(id, served);
      res.status(200).json({ message: 'Estado actualizado' });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  },

  async getCompliance(req: Request, res: Response) {
    const { userId } = req.params;
    const weekStart = (req.query.weekStart as string) || getWeekStart(new Date());

    try {
      const stats = await WeeklyMenuRepository.getCompliance(Number(userId), weekStart);
      const total = parseInt(stats.total) || 0;
      const completed = parseInt(stats.completed) || 0;
      res.status(200).json({
        total,
        completed,
        percentage: total > 0 ? Math.round((completed / total) * 100) : 0,
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  },
};
