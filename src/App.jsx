import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"; // shadcn dialog

export default function App() {
  const [ingredient, setIngredient] = useState("");
  const [meals, setMeals] = useState([]);
  const [filters, setFilters] = useState({
    time: "",
    mood: "",
    vegetarian: false,
    dislike: "",
  });
  const [selectedMeal, setSelectedMeal] = useState(null);

  const fetchMeals = async () => {
    if (!ingredient) return;

    const res = await fetch(
      `https://www.themealdb.com/api/json/v1/1/filter.php?i=${ingredient}`
    );
    const data = await res.json();

    if (data.meals) {
      // Fetch full details
      const detailedMeals = await Promise.all(
        data.meals.map(async (m) => {
          const res2 = await fetch(
            `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${m.idMeal}`
          );
          const detailData = await res2.json();
          return detailData.meals[0];
        })
      );
      setMeals(detailedMeals);
    } else {
      setMeals([]);
    }
  };

  // Filter meals
  const filteredMeals = meals.filter((meal) => {
    if (filters.time === "fast" && !["Side", "Starter", "Snack"].includes(meal.strCategory)) {
      return false;
    }
    if (filters.time === "medium" && !["Beef", "Chicken", "Pork", "Seafood"].includes(meal.strCategory)) {
      return false;
    }
    if (filters.time === "long" && !["Lamb", "Pasta"].includes(meal.strCategory)) {
      return false;
    }
    if (filters.mood === "snack" && !["Starter", "Side", "Snack"].includes(meal.strCategory)) {
      return false;
    }
    if (filters.mood === "meal" && ["Dessert", "Starter", "Snack"].includes(meal.strCategory)) {
      return false;
    }
    if (filters.mood === "dessert" && meal.strCategory !== "Dessert") {
      return false;
    }
    if (filters.vegetarian && meal.strCategory !== "Vegetarian") {
      return false;
    }
    if (filters.dislike && meal.strMeal.toLowerCase().includes(filters.dislike.toLowerCase())) {
      return false;
    }
    return true;
  });

  // Extract ingredients + measures
  const getIngredients = (meal) => {
    const ingredients = [];
    for (let i = 1; i <= 20; i++) {
      const ing = meal[`strIngredient${i}`];
      const meas = meal[`strMeasure${i}`];
      if (ing && ing.trim() !== "") {
        ingredients.push(`${meas} ${ing}`);
      }
    }
    return ingredients;
  };

  return (
    <div className="min-h-screen p-6 bg-gray-50">
      <h1 className="text-3xl font-bold mb-6">🍳 RecipQueen</h1>

      {/* Input + Button */}
      <div className="flex gap-2 mb-6">
        <input
          type="text"
          placeholder="Add Ingredient..."
          value={ingredient}
          onChange={(e) => setIngredient(e.target.value)}
          className="border rounded p-2 flex-1"
        />
        <button
          onClick={fetchMeals}
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          Let’s Cook
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-4 mb-6">
        <select
          onChange={(e) => setFilters({ ...filters, time: e.target.value })}
          className="border p-2 rounded"
        >
          <option value="">Cooking Time</option>
          <option value="fast">Fast</option>
          <option value="medium">Medium</option>
          <option value="long">Long</option>
        </select>

        <select
          onChange={(e) => setFilters({ ...filters, mood: e.target.value })}
          className="border p-2 rounded"
        >
          <option value="">Mood</option>
          <option value="snack">Snack</option>
          <option value="meal">Full Meal</option>
          <option value="dessert">Dessert</option>
        </select>

        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            onChange={(e) =>
              setFilters({ ...filters, vegetarian: e.target.checked })
            }
          />
          Vegetarian
        </label>

        <input
          type="text"
          placeholder="Dislike (e.g. beef)"
          onChange={(e) =>
            setFilters({ ...filters, dislike: e.target.value })
          }
          className="border p-2 rounded"
        />
      </div>

      {/* Meals */}
      {filteredMeals.length === 0 ? (
        <p>No meals found. Try adjusting filters.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filteredMeals.map((meal) => (
            <div key={meal.idMeal} className="bg-white shadow rounded p-4">
              <img
                src={meal.strMealThumb}
                alt={meal.strMeal}
                className="w-full rounded mb-3"
              />
              <h2 className="text-lg font-semibold">{meal.strMeal}</h2>
              <p className="text-sm text-gray-500">{meal.strCategory}</p>
              <button
                className="mt-3 bg-green-600 text-white px-3 py-1 rounded"
                onClick={() => setSelectedMeal(meal)}
              >
                View Recipe
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Recipe Modal */} 
      <Dialog open={!!selectedMeal} onOpenChange={() => setSelectedMeal(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          {selectedMeal && (
            <>
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold">{selectedMeal.strMeal}</DialogTitle>
                <DialogDescription>
                  {selectedMeal.strCategory} • {selectedMeal.strArea}
                </DialogDescription>
              </DialogHeader>

              {/* Main Image */}
              <img
                src={selectedMeal.strMealThumb}
                alt={selectedMeal.strMeal}
                className="w-full rounded-lg mb-6"
              />

              {/* Ingredients with images */}
              <h3 className="text-xl font-semibold mb-3">📝 Ingredients</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                {Array.from({ length: 20 }).map((_, i) => {
                  const ing = selectedMeal[`strIngredient${i + 1}`];
                  const meas = selectedMeal[`strMeasure${i + 1}`];
                  if (ing && ing.trim() !== "") {
                    return (
                      <div
                        key={i}
                        className="flex flex-col items-center text-center p-2 border rounded-lg bg-gray-50"
                      >
                        <img
                          src={`https://www.themealdb.com/images/ingredients/${ing}-Small.png`}
                          alt={ing}
                          className="w-16 h-16 mb-2"
                        />
                        <p className="font-medium">{ing}</p>
                        <p className="text-sm text-gray-600">{meas}</p>
                      </div>
                    );
                  }
                  return null;
                })}
              </div>

              {/* Instructions */}
              <h3 className="text-xl font-semibold mb-3">👨‍🍳 Instructions</h3>
              <p className="text-sm leading-relaxed whitespace-pre-line">
                {selectedMeal.strInstructions}
              </p>
            </>
          )}
        </DialogContent>
      </Dialog>

    </div>
  );
}
