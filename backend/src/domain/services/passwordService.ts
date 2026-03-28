import bcrypt from 'bcryptjs';

export const PasswordService = {
  hash(password: string) {
    return bcrypt.hashSync(password, 10);
  },
  compare(password: string, hashed: string) {
    return bcrypt.compareSync(password, hashed);
  },
};
