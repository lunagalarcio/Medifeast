export interface Recipes {
  id: number;
  titulo: string;
  descripcion: string;
  categoria: 'desayuno' | 'almuerzo' | 'cena' | 'snack';
  condicion: 'diabetes' | 'hipertension' | 'renal' | 'ninguna' | 'general' | null;
  tipo_dieta: 'vegana' | 'vegetariana' | 'omnivora';
  imagen_url: string;
  instrucciones: string;
  ingredientes: string;
}
