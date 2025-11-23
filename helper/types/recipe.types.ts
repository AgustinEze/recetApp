/**
 * Tipos relacionados con las recetas
 */

export interface Recipe {
  id: number;
  title: string;
  estimatedTime: number; // minutos
  ingredients: string[];
  instructions: string;
  category?: 'rapida' | 'vegetariana' | 'con-carne' | 'pasta' | 'ensalada';
  difficulty?: 'facil' | 'media' | 'dificil';
}

export interface RecipeFilters {
  maxTime?: number;
  excludeIngredients?: string[];
  category?: Recipe['category'];
}
