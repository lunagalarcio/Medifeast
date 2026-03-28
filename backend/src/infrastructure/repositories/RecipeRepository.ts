import { pool } from '../shared/database';
import { Recipes } from '../../domain/models/Recipes';

export const RecipeRepository = {
  async getAllRecipes(): Promise<Recipes[]> {
    const result = await pool.query('SELECT * FROM recipes');
    return result.rows;
  }
  ,
  async getFilteredRecipes(filters: Partial<Recipes>): Promise<Recipes[]> {
  let query = 'SELECT * FROM recipes WHERE 1=1';
  const values: any[] = [];

  if (filters.categoria) {
    values.push(filters.categoria);
    query += ` AND categoria = $${values.length}`;
  }

  if (filters.condicion) {
    values.push(filters.condicion);
    query += ` AND condicion = $${values.length}`;
  }

  if (filters.tipo_dieta) {
    values.push(filters.tipo_dieta);
    query += ` AND tipo_dieta = $${values.length}`;
  }

  const result = await pool.query(query, values);
  return result.rows;
}
};
 