import { useState, useCallback } from 'react';
import { INITIAL_RECIPES } from 'helper';
import type { Recipe } from 'helper';
import { getRandomItem, getRandomItemExcept } from '@/lib/utils';

/**
 * Hook para manejar la lógica de recetas
 */
export function useRecipes() {
  const [currentRecipe, setCurrentRecipe] = useState<Recipe | null>(null);
  const [recipes] = useState<Recipe[]>(INITIAL_RECIPES);

  /**
   * Obtiene una receta aleatoria
   */
  const getRandomRecipe = useCallback(() => {
    const recipe = getRandomItem(recipes);
    setCurrentRecipe(recipe);
    return recipe;
  }, [recipes]);

  /**
   * Obtiene una receta diferente a la actual
   */
  const getAnotherRecipe = useCallback(() => {
    if (!currentRecipe) {
      return getRandomRecipe();
    }

    const recipe = getRandomItemExcept(recipes, currentRecipe);
    setCurrentRecipe(recipe);
    return recipe;
  }, [recipes, currentRecipe, getRandomRecipe]);

  return {
    currentRecipe,
    recipes,
    getRandomRecipe,
    getAnotherRecipe
  };
}
