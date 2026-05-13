// Repositories
import * as recipeRepository from '../database/recipe.repository.js';

import { scrapeRecipe } from '../../utils/recipeScraper.js';

export const getSavedRecipesByUser = async (userId: number) => {
    // Business logic lives here
    // (e.g. permissions, transformations later)
    return recipeRepository.getSavedRecipesByUser(userId);
};

export const getRecommendedRecipesByUser = async (userId: number) => {
    return recipeRepository.getRecommendedRecipesByUser(userId);
};

// export const updateSavedRecipe = async (req: Request, res: Response) => {};
// export const deleteSavedRecipe = async (req: Request, res: Response) => {};
