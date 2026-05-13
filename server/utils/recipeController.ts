// This file contains the main controller function for handling 
// the recipe import flow.

// Libraries
import type { Request, Response } from 'express';

// Services
import { scrapeRecipe } from './recipeScraper.js';
import { parseIngredient } from './ingredientParser.js';
import { pool } from '../src/database/database.js';

export async function saveRecipeFromUrl(req: Request, res: Response) {
    if (!req.user) {
        res.status(401).json({ message: 'Unauthorized' });
        return;
    }

    const userId = Number(req.user.userId);

    const { url } = req.body;

    if (!url) {
        return res.status(400).json({ error: 'URL is required' });
    }

    // Validate URL format
    if (typeof url !== 'string' || !url.trim()) {
        res.status(400).json({ message: 'Invalid URL' });
        return;
    }

    const parsedUrl = new URL(url);

    if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
        res.status(400).json({
            message: 'URL must start with http:// or https://',
        });
        return;
    }

    const allowedDomains = [
        'www.foodnetwork.com',
        'www.allrecipes.com',
        'www.bbcgoodfood.com',
    ];
    if (!allowedDomains.includes(parsedUrl.hostname)) {
        res.status(400).json({
            message: 'URL domain is not supported for import',
        });
        return;
    }

    const response = await fetch(parsedUrl.href, {
        method: 'HEAD',
        headers: {
            'User-Agent':
                'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.5',
        },
    });

    if (!response.ok) {
        res.status(404).json({
            message: 'The link appears to be broken or private.',
        });
        return;
    }

    const recipe = await scrapeRecipe(url);

    if (!recipe) {
        return res
            .status(404)
            .json({ error: 'Recipe not found at the provided URL' });
    }

    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // Insert the recipe into the database
        const insertRecipeQuery = `INSERT INTO recipes (title, source_url, image_url, total_time_minutes, original_site_rating)
            VALUES ($1, $2, $3, $4, $5)
            ON CONFLICT (source_url) DO NOTHING
            RETURNING id;`;

        const recipeResult = await client.query(insertRecipeQuery, [
            recipe.title,
            recipe.sourceUrl,
            recipe.imageUrl,
            recipe.totalTime,
            recipe.originalSiteRating,
        ]);

        // If the recipe didn't return an ID, it means the recipe already exists
        if (recipeResult.rows.length === 0) {
            await client.query('ROLLBACK');
            return res
                .status(409)
                .json({ message: 'Recipe already exists in database.' });
        }

        // Otherwise
        const recipeId = recipeResult.rows[0].id;

        // Process and insert each ingredient
        for (const ingredientText of recipe.ingredients) {
            const parsedIngredients = parseIngredient(ingredientText);
            for (const parsedIngredient of parsedIngredients) {
                const insertIngredientQuery = `
                INSERT INTO food (food_name)
                VALUES ($1)
                ON CONFLICT (food_name) 
                DO UPDATE SET food_name = EXCLUDED.food_name
                RETURNING id;
                `;

                const ingredientResult = await client.query(
                    insertIngredientQuery,
                    [parsedIngredient]
                );
                const ingredientId = ingredientResult.rows[0].id;

                // Create the bridge connecting the Recipe to the Core Ingredient
                // We also save the raw text here for the React UI to display!
                const insertBridgeQuery = `
                    INSERT INTO recipe_ingredients (recipe_id, food_id, raw_display_text)
                    VALUES ($1, $2, $3)
                    ON CONFLICT DO NOTHING;
                `;
                await client.query(insertBridgeQuery, [
                    recipeId,
                    ingredientId,
                    ingredientText,
                ]);
            }
        }

        // Insert into user_saved_recipes to link the recipe to the user (with carrot_rating and user_review as null for now)
        const insertUserRecipeQuery = `
            INSERT INTO user_saved_recipes (user_id, recipe_id)
            VALUES ($1, $2)
            ON CONFLICT DO NOTHING;
        `;
        await client.query(insertUserRecipeQuery, [userId, recipeId]);

        await client.query('COMMIT');
        res.status(201).json({
            message: 'Recipe saved successfully',
            recipeId,
        });
    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Database error during save:', error);
        res.status(500).json({ error: 'Failed to save recipe to database.' });
    } finally {
        client.release();
    }
}
