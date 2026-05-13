import { fetchJson } from './fetchJson';
import type { FoodUnitType, FoodEditType } from '../types/food';

import { BASE_URL } from './fetchJson';

export const getPantry = () =>
    fetchJson<FoodUnitType[]>(`${BASE_URL}/pantry`, { credentials: 'include' });

export const addFoodItem = (food: FoodUnitType) =>
    fetchJson<FoodUnitType>(`${BASE_URL}/pantry`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(food),
        credentials: 'include',
    });

// Return type might be wrong!!!
export const changeFoodItem = (food: FoodEditType) =>
    fetchJson<FoodUnitType>(`${BASE_URL}/pantry/${food.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(food),
        credentials: 'include',
    });

export const deleteFoodItem = (foodId: number) =>
    fetchJson<any>(`${BASE_URL}/pantry/${foodId}/delete`, {
        method: 'PATCH',
        credentials: 'include',
    });
