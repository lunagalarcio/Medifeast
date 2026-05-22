import { pool } from '../shared/database';

export const WeeklyMenuRepository = {
  async findByUserAndWeek(userId: number, weekStart: string) {
    const result = await pool.query(
      `SELECT wm.*, r.titulo AS recipe_titulo, r.descripcion AS recipe_descripcion,
              r.imagen_url AS recipe_imagen_url
       FROM weekly_menus wm
       JOIN recipes r ON r.id = wm.recipe_id
       WHERE wm.user_id = $1 AND wm.week_start = $2
       ORDER BY wm.day_of_week, wm.meal_type`,
      [userId, weekStart]
    );
    return result.rows;
  },

  async upsert(userId: number, weekStart: string, dayOfWeek: number, mealType: string, recipeId: number) {
    const result = await pool.query(
      `INSERT INTO weekly_menus (user_id, week_start, day_of_week, meal_type, recipe_id)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (user_id, week_start, day_of_week, meal_type)
       DO UPDATE SET recipe_id = $5, updated_at = CURRENT_TIMESTAMP
       RETURNING id`,
      [userId, weekStart, dayOfWeek, mealType, recipeId]
    );
    return result.rows[0].id;
  },

  async delete(id: number) {
    await pool.query('DELETE FROM weekly_menus WHERE id = $1', [id]);
  },

  async toggleServed(id: number, served: boolean) {
    await pool.query(
      'UPDATE weekly_menus SET served = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
      [served, id]
    );
  },

  async getCompliance(userId: number, weekStart: string) {
    const result = await pool.query(
      `SELECT COUNT(*) AS total,
              COUNT(*) FILTER (WHERE served = TRUE) AS completed
       FROM weekly_menus
       WHERE user_id = $1 AND week_start = $2`,
      [userId, weekStart]
    );
    return result.rows[0];
  },

  async deleteUserWeek(userId: number, weekStart: string) {
    await pool.query('DELETE FROM weekly_menus WHERE user_id = $1 AND week_start = $2', [userId, weekStart]);
  },
};
