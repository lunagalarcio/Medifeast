import { UserFormRepository } from '../../infrastructure/repositories/UserFormRepository';
import { Form } from '../../domain/models/Form';

export const FormUser = async (form: Form): Promise<void> => {
  const { userId, edad, peso, altura, genero, enfermedad, actividadFisica } = form;

  if (!userId || !edad || !peso || !altura || !genero || !enfermedad || !actividadFisica) {
    throw new Error('Todos los campos son obligatorios');
  }

  await UserFormRepository.save(form);
};
