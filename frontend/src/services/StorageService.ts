const API_URL = 'http://192.168.1.7:3000/api';

export interface User {
  id: number;
  name: string;
  email: string;
  password?: string;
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

export interface Recipe {
  id: number;
  titulo: string;
  descripcion: string;
  imagen_url: string;
  categoria: string;
}

export interface WeeklyMenuEntry {
  id: number;
  user_id: number;
  week_start: string;
  day_of_week: number;
  meal_type: string;
  recipe_id: number;
  served: boolean;
  recipe_titulo: string;
  recipe_descripcion: string;
  recipe_imagen_url: string;
}

export interface ComplianceStats {
  total: number;
  completed: number;
  percentage: number;
}

export const StorageService = {
  async saveUser(user: Omit<User, 'id'>): Promise<User> {
    const response = await fetch(`${API_URL}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(user),
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Error al registrar');
    return { id: data.id, name: user.name, email: user.email };
  },

  async login(email: string, password: string): Promise<User> {
    const response = await fetch(`${API_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Credenciales inválidas');
    return data;
  },

  async logout(): Promise<void> {},

  async saveForm(form: UserForm): Promise<any> {
    const response = await fetch(`${API_URL}/form`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Error al guardar formulario');
    return data;
  },

  async getFormByUserId(userId: number): Promise<UserForm | null> {
    const response = await fetch(`${API_URL}/form/${userId}`);
    if (!response.ok) return null;
    return await response.json();
  },

  async getRecipes(filters?: { categoria?: string; condicion?: string }): Promise<Recipe[]> {
    const params = new URLSearchParams();
    if (filters?.categoria) params.append('categoria', filters.categoria);
    if (filters?.condicion) params.append('condicion', filters.condicion);

    const response = await fetch(`${API_URL}/recipes?${params.toString()}`);
    if (!response.ok) throw new Error('Error al obtener recetas');
    return await response.json();
  },

  async addFavorite(userId: number, recipeId: number): Promise<void> {
    const response = await fetch(`${API_URL}/favorites`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, recipeId }),
    });
    if (!response.ok) throw new Error('Error al agregar favorito');
  },

  async removeFavorite(userId: number, recipeId: number): Promise<void> {
    const response = await fetch(`${API_URL}/favorites/${userId}/${recipeId}`, {
      method: 'DELETE',
    });
    if (!response.ok) throw new Error('Error al eliminar favorito');
  },

  async getFavorites(userId: number): Promise<Recipe[]> {
    const response = await fetch(`${API_URL}/favorites/${userId}`);
    if (!response.ok) return [];
    return await response.json();
  },

  // Weekly Menu
  async initWeeklyMenu(userId: number): Promise<{ weekStart: string; entries: any[] }> {
    const response = await fetch(`${API_URL}/menu/init`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Error al generar menú');
    return data;
  },

  async getWeeklyMenu(userId: number, weekStart?: string): Promise<WeeklyMenuEntry[]> {
    const params = weekStart ? `?weekStart=${weekStart}` : '';
    const response = await fetch(`${API_URL}/menu/${userId}${params}`);
    if (!response.ok) return [];
    return await response.json();
  },

  async replaceMeal(id: number, recipeId: number): Promise<void> {
    const response = await fetch(`${API_URL}/menu/replace`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, recipeId }),
    });
    if (!response.ok) throw new Error('Error al reemplazar receta');
  },

  async toggleServed(id: number, served: boolean): Promise<void> {
    const response = await fetch(`${API_URL}/menu/toggle-served`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, served }),
    });
    if (!response.ok) throw new Error('Error al actualizar estado');
  },

  async getCompliance(userId: number, weekStart?: string): Promise<ComplianceStats> {
    const params = weekStart ? `?weekStart=${weekStart}` : '';
    const response = await fetch(`${API_URL}/menu/${userId}/compliance${params}`);
    if (!response.ok) return { total: 0, completed: 0, percentage: 0 };
    return await response.json();
  },
};