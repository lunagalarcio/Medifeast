import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEYS = {
  USERS: '@medifeast_users',
  FORMS: '@medifeast_forms',
  CURRENT_USER: '@medifeast_current_user',
};

export interface User {
  id: number;
  name: string;
  email: string;
  password: string;
}

export interface UserForm {
  userId: number;
  edad: number;
  peso: number;
  altura: number;
  genero: string;
  enfermedad: string;
  actividadFisica: string;
}

const generateId = (): number => {
  return Date.now();
};

export const StorageService = {
  async getUsers(): Promise<User[]> {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.USERS);
    return data ? JSON.parse(data) : [];
  },

  async saveUser(user: Omit<User, 'id'>): Promise<User> {
    const users = await this.getUsers();
    const existingUser = users.find(u => u.email === user.email);
    if (existingUser) {
      throw new Error('El correo ya está registrado');
    }
    const newUser: User = { ...user, id: generateId() };
    users.push(newUser);
    await AsyncStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    return newUser;
  },

  async login(email: string, password: string): Promise<User> {
    const users = await this.getUsers();
    const user = users.find(u => u.email === email && u.password === password);
    if (!user) {
      throw new Error('Credenciales inválidas');
    }
    await AsyncStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    return user;
  },

  async logout(): Promise<void> {
    await AsyncStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  },

  async getCurrentUser(): Promise<User | null> {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    return data ? JSON.parse(data) : null;
  },

  async getForms(): Promise<UserForm[]> {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.FORMS);
    return data ? JSON.parse(data) : [];
  },

  async saveForm(form: UserForm): Promise<UserForm> {
    const forms = await this.getForms();
    const existingIndex = forms.findIndex(f => f.userId === form.userId);
    if (existingIndex >= 0) {
      forms[existingIndex] = form;
    } else {
      forms.push(form);
    }
    await AsyncStorage.setItem(STORAGE_KEYS.FORMS, JSON.stringify(forms));
    return form;
  },

  async getFormByUserId(userId: number): Promise<UserForm | null> {
    const forms = await this.getForms();
    return forms.find(f => f.userId === userId) || null;
  },
};