// React
import { useState, useEffect } from 'react';

// Components
import { ImportModal } from './import_recipe_modal';
import { Loading } from '../loading/loading';

// API
import * as recipeAPI from '../../api/recipe.api';

// Images
import placeholderImage from '../../assets/placeholder-recipe-image.jpg';

// Types
import type { Recipe, RecipeCardProps, RecipeHubProps } from '../../types';

// Styles
import '../../styles/recipe_hub/recipe_hub.css';

function RecipeHub({ userId }: RecipeHubProps) {
    // UI State
    const [isImportModalOpen, setIsImportModalOpen] = useState<boolean>(false);
    const [loading, setLoading] = useState<boolean>(true);

    // Data State
    const [savedRecipes, setSavedRecipes] = useState<Recipe[]>([]);
    const [recommendedRecipes, setRecommendedRecipes] = useState<Recipe[]>([]);

    // Fetch saved recipes from the server
    const fetchSavedRecipes = async () => {
        try {
            const res = await recipeAPI.getSavedRecipes();
            setSavedRecipes(res);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching saved recipes:', error);
        }
    };

    // Fetch recommended recipes based on pantry contents
    const fetchRecommendedRecipes = async () => {
        try {
            // This would be another API call to fetch recommended recipes based on pantry contents
            const res = await recipeAPI.getRecommendedRecipes();
            console.log('Recommended recipes fetched:', res);
            setRecommendedRecipes(res);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching recommended recipes:', error);
        }
    };

    // Fetch saved recipes on mount
    useEffect(() => {
        fetchSavedRecipes();
        fetchRecommendedRecipes();
    }, [userId]);

    const handleImportClose = () => {
        setIsImportModalOpen(false);
        fetchSavedRecipes(); // Refresh the saved recipes list after importing
    };

    if (loading) {
        return <Loading />;
    }

    return (
        <div className="recipe-hub">
            {/* SAVED RECIPES */}
            <div className="recipe-hub-section saved-recipes">
                <div className="recipe-hub-section header">
                    <h2 className="recipe-hub-section title">Saved Recipes</h2>
                    <div className="recipe-hub-section actions">
                        <button
                            onClick={() => setIsImportModalOpen(true)}
                            className="recipe-hub-section import-recipe-button"
                        >
                            + Import Recipe URL
                        </button>
                        <button className="recipe-hub-section custom-recipe-button">
                            Write Custom Recipe
                        </button>
                    </div>
                </div>
                <div className="recipe-hub-section scroll-container horizontal">
                    {savedRecipes.length === 0 ? (
                        <p className="recipe-hub-section empty-state">
                            You haven't saved any recipes yet.
                        </p>
                    ) : (
                        savedRecipes.map((recipe) => (
                            <RecipeCard
                                key={recipe.id}
                                recipe={recipe}
                                layout="horizontal"
                            />
                        ))
                    )}
                </div>
            </div>

            {/* 3. VERTICAL GRID: PANTRY MATCHES */}
            <div className="recipe-hub-section recommended-recipes">
                <h2 className="recipe-hub-section title">
                    Recommended Recipes
                </h2>
                {recommendedRecipes.length === 0 ? (
                    <p className="recipe-hub-section empty-state">
                        Add items to your pantry to see recommendations!
                    </p>
                ) : (
                    <div className="recipe-hub-section matches-grid">
                        {recommendedRecipes.map((recipe) => (
                            <RecipeCard
                                key={recipe.id}
                                recipe={recipe}
                                layout="vertical"
                            />
                        ))}
                    </div>
                )}
            </div>

            {/* Render the modal if the state is true */}
            {isImportModalOpen && <ImportModal onClose={handleImportClose} />}
        </div>
    );
}

// TODO: This component can be isolated into its own file
// TODO: Need to make this display more things and have link if it is a site url
function RecipeCard({ recipe, layout }: RecipeCardProps) {
    return (
        <div className={`recipe-card ${layout}`}>
            <img
                className="recipe-card-image"
                src={recipe.imageUrl || placeholderImage}
                alt={recipe.title}
            />
            <h3 className="recipe-card-title">{recipe.title}</h3>
        </div>
    );
}

export { RecipeHub };
