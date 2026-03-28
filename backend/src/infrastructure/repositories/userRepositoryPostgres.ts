import { pool } from '../shared/database';
import { User } from '../../domain/models/User';

export const UserRepositoryPostgres = {
  async create(user: User): Promise<void> {
    const query = 'INSERT INTO users (name, email, password) VALUES ($1, $2, $3)';
    await pool.query(query, [user.name, user.email, user.password]);
  },

  async findByEmail(email: string): Promise<User | null> {
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    return result.rows[0] || null;
  },
};
