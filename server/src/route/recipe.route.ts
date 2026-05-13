// Libraries
import { Router } from 'express';

// Middleware
import { authenticateToken } from '../auth/auth.middleware.js';

// Controllers
import {
    getSavedRecipesByUser,
    getRecommendedRecipesByUser,
    // updateSavedRecipe,
    // deleteSavedRecipe,
} from '../controller/recipe.controller.js';

// Utils
import { saveRecipeFromUrl } from '../../utils/recipeController.js';

const recipeRouter = Router();

// Recipe Routes
// GET: Get all saved recipes for the authenticated user
recipeRouter.get('/recipes/saved', authenticateToken, getSavedRecipesByUser);
// GET: Get recommended recipes based on the user's pantry contents
recipeRouter.get(
    '/recipes/recommended',
    authenticateToken,
    getRecommendedRecipesByUser
);
// POST: Import a recipe from a URL and save it to the user's collection
recipeRouter.post('/recipes/import', authenticateToken, saveRecipeFromUrl);
// // POST: Create a custom recipe (not implemented yet)
// recipeRouter.post('/recipes/custom', authenticateToken, createCustomRecipe);
// // PATCH: Update a saved recipe (e.g., after editing)
// recipeRouter.patch('/recipes/:recipeId', authenticateToken, updateSavedRecipe);
// // DELETE: Delete a saved recipe from the user's collection
// recipeRouter.delete('/recipes/:recipeId', authenticateToken, deleteSavedRecipe);

export { recipeRouter };
