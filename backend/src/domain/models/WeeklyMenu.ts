export interface WeeklyMenuEntry {
  id: number;
  user_id: number;
  week_start: string;
  day_of_week: number;
  meal_type: string;
  recipe_id: number;
  served: boolean;
  recipe_titulo?: string;
  recipe_descripcion?: string;
  recipe_imagen_url?: string;
}
