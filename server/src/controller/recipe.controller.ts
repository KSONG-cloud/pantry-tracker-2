// Libraries
import type { Request, Response } from 'express';

// Services
import * as recipeService from '../service/recipe.service.js';

const handleError = (error: unknown, res: Response) => {
    console.error('Controller error:', error);

    if (error instanceof Error) {
        // Optional: you can inspect error.name or extend to custom error types
        res.status(400).json({ message: error.message });
    } else {
        // Fallback for unknown error types
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const getSavedRecipesByUser = async (req: Request, res: Response) => {
    try {
        if (!req.user) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        const userId = Number(req.user.userId);

        if (Number.isNaN(userId)) {
            res.status(400).json({ message: 'Invalid user id' });
            return;
        }

        const savedRecipes = await recipeService.getSavedRecipesByUser(userId);
        res.status(200).json(savedRecipes);
    } catch (error) {
        handleError(error, res);
    }
};

export const getRecommendedRecipesByUser = async (
    req: Request,
    res: Response
) => {
    try {
        if (!req.user) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        const userId = Number(req.user.userId);

        if (Number.isNaN(userId)) {
            res.status(400).json({ message: 'Invalid user id' });
            return;
        }

        const recommendedRecipes =
            await recipeService.getRecommendedRecipesByUser(userId);
        res.status(200).json(recommendedRecipes);
    } catch (error) {
        handleError(error, res);
    }
};

// export const createCustomRecipe = async (req: Request, res: Response) => {};

// export const updateSavedRecipe = async (req: Request, res: Response) => {};

// export const deleteSavedRecipe = async (req: Request, res: Response) => {};
