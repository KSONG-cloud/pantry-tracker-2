// -------------------- Source ----------------

export interface UserSavedRecipe {
    userId: number;
    recipeId: number;
    carrotRating: number;
    userReview: string;
    savedAt: number;
}

export interface Recipe {
    id: number;
    title: string;
    sourceUrl: string | null;
    imageUrl: string | null;
    totalTimeMinutes: number | null;
    originalSiteRating: number | null;
    authorId: number | null;
}

export interface RecipeIngredient {
    recipeId: number;
    foodId: number;
    rawDisplayText: string;
}

// -------------------- DTO ----------------

// When importing from a URL, we don't have an ID yet
export type ImportRecipeDTO = {
    url: string;
};

// When saving a scraped recipe to the database
// We omit 'id' and 'createdAt' because the DB generates those
export type CreateRecipeDTO = Omit<Recipe, 'id' | 'createdAt'>;

// For the "Edit Recipe" form
// Partial makes every field optional, so you can update just the title if you want
export type UpdateRecipeDTO = Partial<CreateRecipeDTO>;

// -------------------- Types for Client ----------------

// For your Recipe Card bubble logic
export interface RecommendedRecipe extends Recipe {
    totalIngredientsNeeded: number;
    userHasCount: number;
    missingIngredientsCount: number;
    // You could even add a list of names of missing items here later
    missingIngredientNames?: string[];
}

// For a "Full Recipe" view that includes the list of ingredients
export interface RecipeWithDetails extends Recipe {
    ingredients: RecipeIngredient[];
}

// Recipe Card Props
export interface RecipeCardProps {
    recipe: Recipe;
    layout: 'horizontal' | 'vertical';
}

export interface RecipeHubProps {
    userId: number;
}
