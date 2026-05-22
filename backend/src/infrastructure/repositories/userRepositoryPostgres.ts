import { pool } from '../shared/database';
import { User } from '../../domain/models/User';

export const UserRepositoryPostgres = {
  async create(user: User): Promise<number> {
    const result = await pool.query(
      'INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING id',
      [user.name, user.email, user.password]
    );
    return result.rows[0].id;
  },

  async findByEmail(email: string): Promise<User | null> {
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    return result.rows[0] || null;
  },
};
