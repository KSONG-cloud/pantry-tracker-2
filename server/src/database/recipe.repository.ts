// Database
import { pool } from '../database/database.js';

// Types
import type { QueryResult } from 'pg';

export const getSavedRecipesByUser = async (userId: number) => {
    const result: QueryResult = await pool.query(
        `SELECT 
        recipes.id,
        recipes.title,
        recipes.image_url AS "imageUrl",
        recipes.source_url AS "sourceUrl",
        recipes.original_site_rating AS "originalSiteRating",
        user_saved_recipes.carrot_rating AS "carrotRating",
        recipes.author_id AS "authorId",
        user_saved_recipes.user_review AS "userReview"
        FROM user_saved_recipes
        JOIN recipes ON user_saved_recipes.recipe_id = recipes.id 
        WHERE user_id = $1`,
        [userId]
    );
    return result.rows;
};

export const getRecommendedRecipesByUser = async (userId: number) => {
    console.log(`Fetching recommended recipes for user ID ${userId}...`); // Debug log
    const result: QueryResult = await pool.query(
        `WITH RecipeStats AS (
            SELECT 
            recipes.id,
            recipes.title,
            recipes.image_url AS "imageUrl",
            recipes.original_site_rating,
            recipes.community_rating,
            COUNT(recipe_ingredients.food_id) AS "totalIngredientsNeeded",
            COUNT(recipe_ingredients.food_id) - COUNT(pantry.food_id) AS "missingCount"
            FROM recipes
            JOIN recipe_ingredients ON recipes.id = recipe_ingredients.recipe_id
            LEFT JOIN pantry ON recipe_ingredients.food_id = pantry.food_id 
            AND pantry.user_id = $1 
            AND pantry.removed = false
            GROUP BY recipes.id
        )
        SELECT * FROM RecipeStats
        ORDER BY "missingCount" ASC, original_site_rating DESC, community_rating DESC NULLS LAST
        LIMIT 20;`,
        [userId]
    );

    console.log('Recommended recipes query result:', result.rows);
    return result.rows;
};
