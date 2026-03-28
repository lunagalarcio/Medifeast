export interface Form {
  userId: number;
  edad: number;
  peso: number;
  altura: number;
  genero: 'femenino' | 'masculino' | 'otro';
  enfermedad: 'diabetes' | 'hipertension' | 'renal' | 'ninguna';
  actividadFisica: 'sedentario' | 'moderado' | 'intenso';
}
