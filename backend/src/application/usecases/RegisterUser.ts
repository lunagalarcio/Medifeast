import { UserRepositoryPostgres } from '../../infrastructure/repositories/userRepositoryPostgres';
import { PasswordService } from '../../domain/services/passwordService';

export const RegisterUser = async (name: string, email: string, password: string): Promise<number> => {
  const existing = await UserRepositoryPostgres.findByEmail(email);
  if (existing) throw new Error('Correo ya registrado');

  const hashed = PasswordService.hash(password);
  const id = await UserRepositoryPostgres.create({ name, email, password: hashed });
  return id;
};

