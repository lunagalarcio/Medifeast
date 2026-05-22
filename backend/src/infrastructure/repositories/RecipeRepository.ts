import { pool } from '../shared/database';
import { Recipes } from '../../domain/models/Recipes';

export const RecipeRepository = {
  async getAllRecipes(): Promise<Recipes[]> {
    const result = await pool.query('SELECT * FROM recipes ORDER BY id');
    return result.rows;
  },

  async getFilteredRecipes(filters: Partial<Recipes>): Promise<Recipes[]> {
    let query = 'SELECT * FROM recipes WHERE 1=1';
    const values: any[] = [];
    let paramIndex = 1;

    if (filters.id) {
      values.push(filters.id);
      query += ` AND id = $${paramIndex++}`;
    }

    if (filters.categoria) {
      values.push(filters.categoria);
      query += ` AND categoria = $${paramIndex++}`;
    }

    if (filters.condicion) {
      values.push(filters.condicion);
      query += ` AND (condicion = $${paramIndex++} OR condicion = 'general' OR condicion IS NULL)`;
    }

    if (filters.tipo_dieta) {
      values.push(filters.tipo_dieta);
      query += ` AND tipo_dieta = $${paramIndex++}`;
    }

    query += ' ORDER BY id';
    const result = await pool.query(query, values);
    return result.rows;
  },

  async getById(id: number): Promise<Recipes | null> {
    const result = await pool.query('SELECT * FROM recipes WHERE id = $1', [id]);
    return result.rows[0] || null;
  }
};