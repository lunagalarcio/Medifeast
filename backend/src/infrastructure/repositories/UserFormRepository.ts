import { pool } from '../shared/database';
import { Form } from '../../domain/models/Form';

export const UserFormRepository = {
  async save(form: Form): Promise<void> {
    const query = `
      INSERT INTO user_forms (user_id, edad, peso, altura, genero, enfermedad, actividad_fisica)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
    `;

    const values = [
      form.userId,
      form.edad,
      form.peso,
      form.altura,
      form.genero,
      form.enfermedad,
      form.actividadFisica,
    ];

    await pool.query(query, values);
  },

  async findByUserId(userId: number): Promise<Form | null> {
    const result = await pool.query(
      'SELECT * FROM user_forms WHERE user_id = $1 ORDER BY created_at DESC LIMIT 1',
      [userId]
    );

    return result.rows[0] || null;
  },
};

