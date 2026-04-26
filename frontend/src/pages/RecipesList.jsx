import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import Navigation from '../components/Navigation'

const mockRecipes = [
  {
    id: 1,
    title: 'Lemon Herb Salmon',
    description: 'A bright seafood dinner with garlic and fresh herbs.',
    ingredients: 'Salmon, lemon, garlic, parsley',
    quantity: '2',
    unit: 'No. of',
    prepTime: '15',
    cookTime: '20',
    servings: '2',
    cuisine: 'Seafood',
    createdBy: 'Amina Saleh',
    isPublic: 'Yes',
  },
]

function RecipesList() {
  const [recipes, setRecipes] = useState(mockRecipes)

  // In real app, fetch from API
  useEffect(() => {
    // fetch('/api/recipes').then(res => res.json()).then(setRecipes)
  }, [])

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark transition-colors">
      <Navigation />
      <div className="mx-auto max-w-7xl px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-semibold text-text-light dark:text-text-dark">Recipes</h1>
          <Link
            to="/recipes/new"
            className="inline-flex items-center rounded-full bg-primary-light dark:bg-primary-dark hover:opacity-90 px-6 py-3 text-sm font-semibold text-text-light dark:text-text-dark transition"
          >
            Add Recipe
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {recipes.map((recipe) => (
            <div key={recipe.id} className="rounded-[2rem] border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark p-6 shadow-[0_16px_40px_rgba(15,23,42,0.08)] transition-colors">
              <h2 className="text-xl font-semibold text-text-light dark:text-text-dark mb-2">{recipe.title}</h2>
              <p className="text-secondary-light dark:text-secondary-dark mb-4">{recipe.description}</p>
              <div className="flex flex-wrap gap-2 text-xs text-secondary-light dark:text-secondary-dark">
                <span>{recipe.cuisine}</span>
                <span>{recipe.quantity} {recipe.unit}</span>
                <span>{recipe.prepTime} min prep</span>
                <span>{recipe.cookTime} min cook</span>
                <span>{recipe.isPublic}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default RecipesList