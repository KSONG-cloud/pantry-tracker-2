// This file contains the main logic for scraping recipe data from 
// a given URL using Cheerio to parse the HTML and extract 
// JSON-LD structured data. 
// It also includes a helper function to convert ISO 8601 duration 
// strings into total minutes, which is useful for standardizing 
// prep/cook/total time data from various recipe sources.

// Libraries
import * as cheerio from 'cheerio';

// Types
import type { Recipe } from '../src/types/types.js';

/**
 * Fetches a recipe from the given URL and extracts the JSON-LD Recipe data
 * @param {string} url The URL of the recipe page to scrape
 */

export async function scrapeRecipe(url: string): Promise<Recipe | null> {
    try {
        // Fetch the raw HTML content of the page
        const res = await fetch(url, {
            headers: {
                'User-Agent':
                    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
            },
        });

        if (!res.ok) {
            throw new Error(`Failed to fetch the page. Status: ${res.status}`);
        }

        const html = await res.text();

        // Load the HTML into Cheerio
        const $ = cheerio.load(html);
        let rawRecipeData: any = null;

        // Find all script tags and look for JSON-LD
        $('script[type="application/ld+json"]').each((i, elem) => {
            try {
                const jsonData = JSON.parse($(elem).html() || '{}');

                // Check if the JSON-LD data is a Recipe
                const findRecipeData = (data: any): any => {
                    if (Array.isArray(data)) {
                        for (const item of data) {
                            const result = findRecipeData(item);
                            if (result) return result;
                        }
                    } else if (data && typeof data === 'object') {
                        // Check if it is a recipe
                        if (
                            data['@type'] === 'Recipe' ||
                            (Array.isArray(data['@type']) &&
                                data['@type'].includes('Recipe'))
                        ) {
                            return data;
                        }
                        // If it's wrapped in a graph array (common in WordPress recipe plugins)
                        if (data['@graph']) {
                            return findRecipeData(data['@graph']);
                        }
                    }
                    return null;
                };
                const recipeNode = findRecipeData(jsonData);
                if (recipeNode) {
                    rawRecipeData = recipeNode;
                    return false; // Break out of the loop once we find the recipe
                }
            } catch (err) {
                // Ignore JSON parsing errors and continue searching
            }
        });

        if (!rawRecipeData) {
            throw new Error('No JSON-LD recipe data found on this page.');
        }

        // 4. Format the raw data to perfectly match our database schema!
        return {
            title: rawRecipeData.name,
            sourceUrl: url,
            // Images can be strings, arrays, or objects in JSON-LD. We grab the first available string.
            imageUrl: extractImageUrl(rawRecipeData.image),
            // The glorious raw ingredients array
            ingredients: rawRecipeData.recipeIngredient || [],
            // Ratings check
            originalSiteRating:
                rawRecipeData.aggregateRating?.ratingValue || null,
            // Optional prep/cook/total time parsing (ISO 8601 durations)
            prepTime: parseIsoDurationToMinutes(rawRecipeData.prepTime) || null,
            cookTime: parseIsoDurationToMinutes(rawRecipeData.cookTime) || null,
            totalTime:
                parseIsoDurationToMinutes(rawRecipeData.totalTime) || null,
            servings: rawRecipeData.recipeYield || null,
        };
    } catch (error) {
        console.error('Scraper Error:', error);
        return null;
    }
}

/**
 * Converts an ISO 8601 Duration string into total minutes.
 * e.g., "PT1H30M" -> 90, "P0Y0M0DT0H30M0.000S" -> 30
 */
export function parseIsoDurationToMinutes(duration: string): number | null {
    if (!duration) return null;

    // 1. Split the string at 'T' to separate the Date from the Time
    const parts = duration.split('T');

    // If there is no 'T', there is no time data to parse
    if (parts.length < 2) return 0;

    const timePart = parts[1]; // "0H30M0.000S"

    if (!timePart) return 0;

    // 2. Extract hours and minutes safely
    const hoursMatch = timePart.match(/(\d+)H/);
    const minutesMatch = timePart.match(/(\d+)M/);

    const hours = hoursMatch ? parseInt(hoursMatch[1] ?? '0', 10) : 0;
    const minutes = minutesMatch ? parseInt(minutesMatch[1] ?? '0', 10) : 0;

    // 3. Return the total in minutes
    return hours * 60 + minutes;
}

/**
 * Safely extracts a single image URL string from messy JSON-LD image data.
 */
function extractImageUrl(imageNode: any): string | null {
    if (!imageNode) return null;

    // 1. If it is already a simple string, return it immediately
    if (typeof imageNode === 'string') {
        return imageNode;
    }

    // 2. If it is a single ImageObject (like Food Network)
    if (typeof imageNode === 'object' && !Array.isArray(imageNode)) {
        if (typeof imageNode.url === 'string') {
            return imageNode.url;
        }
    }

    // 3. If it is an array, we grab the first item and inspect it
    if (Array.isArray(imageNode) && imageNode.length > 0) {
        const firstItem = imageNode[0];

        // Is it an array of strings?
        if (typeof firstItem === 'string') {
            return firstItem;
        }

        // Is it an array of ImageObjects?
        if (
            typeof firstItem === 'object' &&
            firstItem !== null &&
            typeof firstItem.url === 'string'
        ) {
            return firstItem.url;
        }
    }

    // If it is some completely unknown format, fail safely
    return null;
}