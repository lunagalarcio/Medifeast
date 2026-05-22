import { pool } from '../shared/database';
import { Form } from '../../domain/models/Form';

export const UserFormRepository = {
  async save(form: Form): Promise<void> {
    const query = `
      INSERT INTO user_forms (user_id, edad, peso, altura, genero, enfermedad, actividad_fisica)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      ON CONFLICT (user_id) DO UPDATE SET
        edad = EXCLUDED.edad,
        peso = EXCLUDED.peso,
        altura = EXCLUDED.altura,
        genero = EXCLUDED.genero,
        enfermedad = EXCLUDED.enfermedad,
        actividad_fisica = EXCLUDED.actividad_fisica,
        updated_at = CURRENT_TIMESTAMP
    `;

    await pool.query(query, [
      form.userId,
      form.edad,
      form.peso,
      form.altura,
      form.genero,
      form.enfermedad,
      form.actividadFisica,
    ]);
  },

  async findByUserId(userId: number): Promise<Form | null> {
    const result = await pool.query(
      'SELECT user_id AS "userId", edad, peso, altura, genero, enfermedad, actividad_fisica AS "actividadFisica" FROM user_forms WHERE user_id = $1',
      [userId]
    );
    return result.rows[0] || null;
  },
};