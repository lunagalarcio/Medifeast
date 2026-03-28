import { UserRepositoryPostgres } from '../../infrastructure/repositories/userRepositoryPostgres';
import { PasswordService } from '../../domain/services/passwordService';

export const LoginUser = async (email: string, password: string) => {
  const user = await UserRepositoryPostgres.findByEmail(email);
  if (!user) throw new Error('Usuario no encontrado');

  const match = PasswordService.compare(password, user.password);
  if (!match) throw new Error('Contraseña incorrecta');

  return { id: user.id, name: user.name, email: user.email };
};
