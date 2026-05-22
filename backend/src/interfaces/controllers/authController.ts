import { Request, Response } from 'express';
import { RegisterUser } from '../../application/usecases/RegisterUser';
import { LoginUser } from '../../application/usecases/LoginUser';

export const AuthController = {
  async register(req: Request, res: Response) {
    const { name, email, password } = req.body;
    try {
      const id = await RegisterUser(name, email, password);
      res.status(201).json({ id, message: 'Usuario registrado' });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  },

  async login(req: Request, res: Response) {
    const { email, password } = req.body;
    try {
      const user = await LoginUser(email, password);
      res.status(200).json(user);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  },
}; 
