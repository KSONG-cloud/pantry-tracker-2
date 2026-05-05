import { Router } from 'express';
import {
    getFoodMap,
    getPantryByUser,
    addFoodItemPantry,
    patchFoodItemPantry,
    deletePantryByUser,
    getFoodGroupsByUser,
    addFoodGroupsByUser,
    patchFoodGroupsByUser,
    reorderFoodGroupsByUser,
    deleteFoodGroupsByUser,
} from '../controller/food.controller.js';

// Middleware
import { authenticateToken } from '../auth/auth.middleware.js';

const foodRouter = Router();

// Food Routes
foodRouter.get('/foodmap', authenticateToken, getFoodMap);

// Pantry Routes
// GET
foodRouter.get('/pantry', authenticateToken, getPantryByUser);
// POST
foodRouter.post('/pantry', authenticateToken, addFoodItemPantry);
// PATCH
foodRouter.patch('/pantry/:pantryId', authenticateToken, patchFoodItemPantry);
// DELETE
foodRouter.patch(
    '/pantry/:pantryId/delete',
    authenticateToken,
    deletePantryByUser
);

// Food Groups Routes
// GET
foodRouter.get('/foodgroups', authenticateToken, getFoodGroupsByUser);
// POST
foodRouter.post('/foodgroups', authenticateToken, addFoodGroupsByUser);
// PATCH
foodRouter.patch(
    '/foodgroups/reorder',
    authenticateToken,
    reorderFoodGroupsByUser
);
foodRouter.patch(
    '/foodgroups/:foodgroupId',
    authenticateToken,
    patchFoodGroupsByUser
);
// DELETE
foodRouter.delete(
    '/foodgroups/:foodgroupId/delete',
    authenticateToken,
    deleteFoodGroupsByUser
);

export { foodRouter };
