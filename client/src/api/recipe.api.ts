// API
import { fetchJson, BASE_URL } from './fetchJson';

// Types
import type { Recipe } from '../types';

export const getSavedRecipes = () =>
    fetchJson<Recipe[]>(`${BASE_URL}/recipes/saved`, {
        credentials: 'include',
    });

export const saveRecipeFromUrl = (url: string) =>
    fetchJson<Recipe>(`${BASE_URL}/recipes/import`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
        credentials: 'include',
    });

export const getRecommendedRecipes = () =>
    fetchJson<Recipe[]>(`${BASE_URL}/recipes/recommended`, {
        credentials: 'include',
    });
