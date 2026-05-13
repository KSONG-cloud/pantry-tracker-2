CREATE TABLE recipes (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    source_url TEXT UNIQUE,
    image_url TEXT,
    total_time_minutes INT,
    original_site_rating DECIMAL(3,2), -- Stores ratings like 4.85
    community_rating DECIMAL(3,2), -- Average rating from users
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE food
ADD CONSTRAINT unique_food_name UNIQUE (food_name);

ALTER TABLE food
ALTER COLUMN food_name SET NOT NULL;

CREATE TABLE recipe_ingredients (
    recipe_id INT REFERENCES recipes(id) ON DELETE CASCADE,
    food_id INT REFERENCES food(id) ON DELETE CASCADE,
    raw_display_text VARCHAR(255) NOT NULL, -- e.g., "2 cups loosely packed spinach"
    PRIMARY KEY (recipe_id, food_id)
);

CREATE TABLE user_saved_recipes (
    user_id INT REFERENCES account(id) ON DELETE CASCADE, -- Assuming your user table is 'users'
    recipe_id INT REFERENCES recipes(id) ON DELETE CASCADE,
    carrot_rating INT CHECK (carrot_rating >= 1 AND carrot_rating <= 5), -- Your custom 5-carrot scale!
    user_review TEXT,
    saved_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, recipe_id)
);

ALTER TABLE recipes 
ADD COLUMN author_id INT REFERENCES account(id) ON DELETE SET NULL;

CREATE OR REPLACE PROCEDURE update_recipe_community_ratings()
LANGUAGE plpgsql
AS $$
BEGIN
    UPDATE recipes r
    SET community_rating = sub.avg_rating
    FROM (
        SELECT recipe_id, AVG(carrot_rating) as avg_rating
        FROM user_saved_recipes
        WHERE carrot_rating IS NOT NULL
        GROUP BY recipe_id
    ) AS sub
    WHERE r.id = sub.recipe_id;

    -- Optional: Explicitly set recipes with no ratings to NULL 
    -- if you want to clear old data
    UPDATE recipes 
    SET community_rating = NULL 
    WHERE id NOT IN (SELECT recipe_id FROM user_saved_recipes WHERE carrot_rating IS NOT NULL);
END;
$$;