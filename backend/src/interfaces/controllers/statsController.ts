import { Request, Response } from 'express';
import { pool } from '../../infrastructure/shared/database';

function getWeekStart(date: Date): string {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  return d.toISOString().split('T')[0];
}

export const StatsController = {
  async getWeeklyStats(req: Request, res: Response) {
    const { userId } = req.params;
    const weekStart = (req.query.weekStart as string) || getWeekStart(new Date());
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 7);
    const endStr = weekEnd.toISOString().split('T')[0];

    try {
      const result = await pool.query(
        `SELECT
          COUNT(*) AS total,
          COUNT(*) FILTER (WHERE status = 'completed') AS completed,
          COUNT(*) FILTER (WHERE status = 'partial') AS partial,
          COUNT(*) FILTER (WHERE status = 'skipped') AS skipped
         FROM meal_tracking
         WHERE user_id = $1 AND tracking_date >= $2 AND tracking_date < $3`,
        [userId, weekStart, endStr]
      );
      const row = result.rows[0];
      const total = parseInt(row.total) || 0;
      res.status(200).json({
        weekStart,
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

  async getSymptomsStats(req: Request, res: Response) {
    const { userId } = req.params;

    try {
      const result = await pool.query(
        `SELECT symptom, COUNT(*) AS count
         FROM symptom_logs
         WHERE user_id = $1 AND symptom != 'ninguno'
         GROUP BY symptom
         ORDER BY count DESC`,
        [userId]
      );
      const total = result.rows.reduce((acc: number, r: any) => acc + parseInt(r.count), 0);
      res.status(200).json({
        symptoms: result.rows.map((r: any) => ({ name: r.symptom, count: parseInt(r.count) })),
        total,
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  },

  async getStreaks(req: Request, res: Response) {
    const { userId } = req.params;

    try {
      const result = await pool.query(
        `SELECT DISTINCT tracking_date
         FROM meal_tracking
         WHERE user_id = $1 AND status IN ('completed', 'partial')
         ORDER BY tracking_date DESC`,
        [userId]
      );

      const dates = result.rows.map((r: any) => r.tracking_date);
      let currentStreak = 0;
      let longestStreak = 0;
      let tempStreak = 0;

      if (dates.length > 0) {
        const today = new Date().toISOString().split('T')[0];
        const todayDate = new Date(today);
        const mostRecent = new Date(dates[0]);

        const diffDays = Math.floor((todayDate.getTime() - mostRecent.getTime()) / (86400000));
        if (diffDays <= 1) {
          currentStreak = 1;
          for (let i = 1; i < dates.length; i++) {
            const prev = new Date(dates[i - 1]);
            const curr = new Date(dates[i]);
            const diff = Math.floor((prev.getTime() - curr.getTime()) / (86400000));
            if (diff === 1) {
              currentStreak++;
            } else {
              break;
            }
          }
        }

        tempStreak = 1;
        longestStreak = 1;
        for (let i = 1; i < dates.length; i++) {
          const prev = new Date(dates[i - 1]);
          const curr = new Date(dates[i]);
          const diff = Math.floor((prev.getTime() - curr.getTime()) / (86400000));
          if (diff === 1) {
            tempStreak++;
            if (tempStreak > longestStreak) longestStreak = tempStreak;
          } else {
            tempStreak = 1;
          }
        }
      }

      res.status(200).json({ currentStreak, longestStreak });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  },

  async getFavoritesStats(req: Request, res: Response) {
    const { userId } = req.params;

    try {
      const result = await pool.query(
        `SELECT r.id, r.titulo, r.imagen_url, COUNT(*) AS count
         FROM user_favorites f
         JOIN recipes r ON r.id = f.recipe_id
         WHERE f.user_id = $1
         GROUP BY r.id, r.titulo, r.imagen_url
         ORDER BY count DESC
         LIMIT 5`,
        [userId]
      );
      res.status(200).json(result.rows.map((r: any) => ({
        id: r.id, titulo: r.titulo, imagen_url: r.imagen_url, count: parseInt(r.count),
      })));
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  },

  async getOverallProgress(req: Request, res: Response) {
    const { userId } = req.params;

    try {
      const mealsResult = await pool.query(
        'SELECT COUNT(*) AS total FROM meal_tracking WHERE user_id = $1', [userId]
      );
      const symptomsResult = await pool.query(
        'SELECT COUNT(*) AS total FROM symptom_logs WHERE user_id = $1 AND symptom != \'ninguno\'', [userId]
      );
      const favResult = await pool.query(
        'SELECT COUNT(*) AS total FROM user_favorites WHERE user_id = $1', [userId]
      );
      const recipesResult = await pool.query(
        'SELECT COUNT(DISTINCT recipe_id) AS total FROM meal_tracking WHERE user_id = $1', [userId]
      );

      res.status(200).json({
        totalMeals: parseInt(mealsResult.rows[0].total) || 0,
        totalSymptoms: parseInt(symptomsResult.rows[0].total) || 0,
        totalFavorites: parseInt(favResult.rows[0].total) || 0,
        totalRecipesTried: parseInt(recipesResult.rows[0].total) || 0,
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  },

  async getAll(req: Request, res: Response) {
    const { userId } = req.params;
    const weekStart = (req.query.weekStart as string) || getWeekStart(new Date());

    try {
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekEnd.getDate() + 7);
      const endStr = weekEnd.toISOString().split('T')[0];

      const [weekly, symptoms, streaks, favStats, progress] = await Promise.all([
        pool.query(
          `SELECT COUNT(*) AS total,
                  COUNT(*) FILTER (WHERE status = 'completed') AS completed,
                  COUNT(*) FILTER (WHERE status = 'partial') AS partial,
                  COUNT(*) FILTER (WHERE status = 'skipped') AS skipped
           FROM meal_tracking WHERE user_id = $1 AND tracking_date >= $2 AND tracking_date < $3`,
          [userId, weekStart, endStr]
        ),
        pool.query(
          `SELECT symptom, COUNT(*) AS count FROM symptom_logs
           WHERE user_id = $1 AND symptom != 'ninguno'
           GROUP BY symptom ORDER BY count DESC`,
          [userId]
        ),
        pool.query(
          `SELECT DISTINCT tracking_date FROM meal_tracking
           WHERE user_id = $1 AND status IN ('completed', 'partial') ORDER BY tracking_date DESC`,
          [userId]
        ),
        pool.query(
          `SELECT r.id, r.titulo, COUNT(*) AS count FROM user_favorites f
           JOIN recipes r ON r.id = f.recipe_id
           WHERE f.user_id = $1 GROUP BY r.id, r.titulo ORDER BY count DESC LIMIT 5`,
          [userId]
        ),
        pool.query(
          `SELECT
            (SELECT COUNT(*) FROM meal_tracking WHERE user_id = $1) AS total_meals,
            (SELECT COUNT(*) FROM symptom_logs WHERE user_id = $1 AND symptom != 'ninguno') AS total_symptoms,
            (SELECT COUNT(*) FROM user_favorites WHERE user_id = $1) AS total_favorites,
            (SELECT COUNT(DISTINCT recipe_id) FROM meal_tracking WHERE user_id = $1) AS total_recipes`,
          [userId]
        ),
      ]);

      const wk = weekly.rows[0];
      const wTotal = parseInt(wk.total) || 0;

      const dates = streaks.rows.map((r: any) => r.tracking_date);
      let currentStreak = 0, longestStreak = 0;
      if (dates.length > 0) {
        const today = new Date().toISOString().split('T')[0];
        const mostRecent = new Date(dates[0]);
        const diffDays = Math.floor((new Date(today).getTime() - mostRecent.getTime()) / 86400000);
        if (diffDays <= 1) {
          currentStreak = 1;
          for (let i = 1; i < dates.length; i++) {
            const diff = Math.floor((new Date(dates[i - 1]).getTime() - new Date(dates[i]).getTime()) / 86400000);
            if (diff === 1) currentStreak++; else break;
          }
        }
        let temp = 1;
        longestStreak = 1;
        for (let i = 1; i < dates.length; i++) {
          const diff = Math.floor((new Date(dates[i - 1]).getTime() - new Date(dates[i]).getTime()) / 86400000);
          if (diff === 1) { temp++; if (temp > longestStreak) longestStreak = temp; }
          else temp = 1;
        }
      }

      res.status(200).json({
        weekly: {
          weekStart,
          total: wTotal,
          completed: parseInt(wk.completed) || 0,
          partial: parseInt(wk.partial) || 0,
          skipped: parseInt(wk.skipped) || 0,
          percentage: wTotal > 0 ? Math.round(((parseInt(wk.completed) + parseInt(wk.partial) * 0.5) / wTotal) * 100) : 0,
        },
        symptoms: symptoms.rows.map((r: any) => ({ name: r.symptom, count: parseInt(r.count) })),
        streaks: { currentStreak, longestStreak },
        favoriteRecipes: favStats.rows.map((r: any) => ({ id: r.id, titulo: r.titulo, count: parseInt(r.count) })),
        progress: {
          totalMeals: parseInt(progress.rows[0].total_meals) || 0,
          totalSymptoms: parseInt(progress.rows[0].total_symptoms) || 0,
          totalFavorites: parseInt(progress.rows[0].total_favorites) || 0,
          totalRecipesTried: parseInt(progress.rows[0].total_recipes) || 0,
        },
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  },
};
