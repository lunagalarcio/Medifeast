import { Recipes } from '../../domain/models/Recipes';
import { RecipeRepository } from '../../infrastructure/repositories/RecipeRepository';

export const getAllRecipes = async (): Promise<Recipes[]> => {
  return await RecipeRepository.getAllRecipes();
};

export const getFilteredRecipes = async (filters: Partial<Recipes>): Promise<Recipes[]> => {
  return await RecipeRepository.getFilteredRecipes(filters);
};