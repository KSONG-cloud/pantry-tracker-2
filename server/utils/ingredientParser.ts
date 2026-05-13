// This file contains the main logic for parsing raw ingredient text 
// into clean, standardized ingredient names that can be matched against 
// the food items in our database. 
// It uses a combination of regex-based cleaning and the Compromise 
// NLP library to handle more complex cases like pluralization and 
// common "trash words" that often appear in ingredient lists 
// (e.g., measurements, adjectives, preparation instructions).

// Libraries
import nlp from 'compromise';

function toTitleCase(str: string) {
    return str
        .toLowerCase()
        .split(' ')
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
}

export function parseIngredient(ingredientText: string) {
    // Split compound ingredients (e.g., "salt and pepper") into separate entries
    const splitRegex = /\s+and\s+|\s+&\s+|\s+or\s+|,/gi;
    const ingredientTextParts = ingredientText
        .split(splitRegex)
        .map((part) => part.trim())
        .filter((part) => part.length > 0);

    // Process each part separately and then join them back together
    const cleanedParts = ingredientTextParts.map((part) => {
        // Clean the ingredient text: lowercase and trim whitespace and remove text inside parentheses

        // Clean the ingredient text: lowercase and trim whitespace and remove text inside parentheses
        const partLowerCase = part
            .toLowerCase()
            .replace(/\s*\(.*?\)\s*/g, ' ')
            .trim();

        // "Trash words" to remove from the ingredient name
        // prettier-ignore
        const trashWords = [
            // Measurements
            'cups', 'cup', 'tablespoons', 'tablespoon', 'tbsp', 'teaspoons', 'teaspoon', 'tsp', 
            'ounces', 'ounce', 'oz', 'grams', 'gram', 'g', 'pounds', 'pound', 'lb', 'kg',
            'cloves', 'clove', 'pinches', 'pinch', 'dashes', 'dash', 'handfuls', 'handful',
            'cans', 'can', 'jars', 'jar', 'packages', 'package', 'slices', 'slice', 'pieces', 
            'piece', 'sprigs', 'sprig', 'stalks', 'stalk', 'bunches', 'bunch', 'half', 'quarter', 
            'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'one', 'two', 
            'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 
            'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'inch', 'inches',
            'cm', 'centimeters', 'milliliters', 'milliliter', 'ml', 'liters', 'liter', 'l',
            // Adjectives & Prep
            'of', 'chopped', 'diced', 'minced', 'fresh', 'crushed', 'peeled', 'grated', 'melted',
            'large', 'small', 'medium', 'whole', 'loosely', 'packed', 'finely', 'thinly', 'to', 
            'taste', 'sliced', 'ground', 'shredded', 'cubed', 'halved', 'quartered', 'rinsed', 
            'drained', 'divided', 'freshly', 'jumbo', 'extra-large', 'extra large', 'zested', 
            'zest', 'juice of', 'rind of', 'optional', 'picked over', 'trimmed', 'seeded', 'pitted', 
            'softened', 'melted', 'beaten', 'room temperature', 'for garnish', 'garnish', 
            'and more for serving', 'more for serving', 'for serving', 'for topping', 'for drizzling', 
            'for sprinkling', 'for dusting', 'for rolling in', 'for coating', 'for dipping',
            'discarded', 'divided', 'separated', 'plus more for serving', 'plus more for garnish', 
            'plus more for topping', 'roughly', 'about', 'approximately', 'around', 'exactly', 'heaping', 
            'level', 'scant', 'generous', 'rounded', 'white parts', 'green parts', 'yellow parts', 
            'red parts', 'brown parts', 'black parts', 'thin', 'thick', 'coarsely', 'lightly', 'firmly', 
            'tightly', 'loosely', 'packed', 'unpacked', 'your choosing', 'as needed', 'as required', 
            'as desired', 'or more', 'or less', 'to preference', 'unsweetened', 'sweetened', 'low-fat', 
            'non-fat', 'full-fat', 'whole-milk', 'skim', 'part-skim', 'skinon', 'skin-on', 
            'boneless', 'bone-in', 'with bones', 'without bones', 'freshly ground', 
            'coarsely ground',
        ];

        const partWithoutTrashWord = trashWords
            .reduce(
                (acc, word) =>
                    acc.replace(new RegExp(`\\b${word}\\b`, 'gi'), ''),
                partLowerCase
            )
            .replace(/\s+/g, ' ')
            .trim();

        // remove all numbers, fractions, and hyphens from the cleaned ingredient for better parsing
        const partWithoutNumbers = partWithoutTrashWord
            .replace(/[\d\/\-]+/g, '')
            .trim();

        // Remove any remaining punctuation
        const cleanedPart = partWithoutNumbers
            .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, '')
            .trim();

        // Use compromise to parse the ingredient string
        const doc = nlp(cleanedPart);

        // Turn all nouns into singular form to standardize ingredient names (e.g., "tomatoes" -> "tomato")
        doc.nouns().toSingular();

        return toTitleCase(doc.text());
    });

    return [...new Set(cleanedParts.filter((item) => item.length > 0))];
}

// // ==========================================
// // Test Execution Block
// // ==========================================
// function testPipeline() {
//     const rawIngredients = [
//         '2 cups of loosely packed fresh baby spinach',
//         '1/2 teaspoon of freshly grated nutmeg',
//         '3 large diced yellow onions',
//         '1 (15 ounce) can of crushed tomatoes',
//         'Salt and pepper to taste',
//     ];

//     console.log('🧹 Running NLP Cleanup Pipeline...\n');

//     rawIngredients.forEach((raw) => {
//         const clean = parseIngredient(raw);
//         console.log(`❌ Raw:   "${raw}"`);
//         console.log(`✅ Clean: "${clean}"\n`);
//     });
// }

// testPipeline();
