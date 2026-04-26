import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import Navigation from '../components/Navigation'

function RecipesList() {
  const [recipes, setRecipes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [creatorNames, setCreatorNames] = useState({})
  const currentUser = JSON.parse(localStorage.getItem('user') || '{}')

  const getCreatorLabel = (createdBy) => {
    if (!createdBy) return 'Author unknown'
    const creatorId = typeof createdBy === 'object' ? createdBy._id?.toString() || createdBy.toString() : createdBy.toString()
    if (creatorId === currentUser.id) return 'You'
    return creatorNames[creatorId] || `User ${creatorId}`
  }

  useEffect(() => {
    const fetchRecipes = async () => {
      try {
        const token = localStorage.getItem('token')
        const response = await axios.get('http://localhost:5000/api/recipes', {
          headers: {
            Authorization: `Bearer ${token}`
          }
        })
        const fetchedRecipes = response.data
        setRecipes(fetchedRecipes)

        const creatorIds = [
          ...new Set(
            fetchedRecipes
              .map((recipe) => {
                const id = typeof recipe.createdBy === 'object' ? recipe.createdBy._id?.toString() || recipe.createdBy.toString() : recipe.createdBy
                return id
              })
              .filter((id) => id && id !== currentUser.id),
          ),
        ]

        const creatorNamesMap = {}
        await Promise.all(
          creatorIds.map(async (creatorId) => {
            if (creatorNames[creatorId]) return
            try {
              const creatorRes = await axios.get(`http://localhost:5000/api/users/id/${creatorId}`, {
                headers: {
                  Authorization: `Bearer ${token}`,
                },
              })
              creatorNamesMap[creatorId] = creatorRes.data?.name || `User ${creatorId}`
            } catch (err) {
              creatorNamesMap[creatorId] = `User ${creatorId}`
            }
          }),
        )

        if (Object.keys(creatorNamesMap).length > 0) {
          setCreatorNames((prev) => ({ ...prev, ...creatorNamesMap }))
        }
      } catch (err) {
        setError('Failed to load recipes')
        console.error('Error fetching recipes:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchRecipes()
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
          {loading ? (
            <div className="col-span-full text-center py-8">
              <p className="text-secondary-light dark:text-secondary-dark">Loading recipes...</p>
            </div>
          ) : error ? (
            <div className="col-span-full text-center py-8">
              <p className="text-red-500">{error}</p>
            </div>
          ) : recipes.length === 0 ? (
            <div className="col-span-full text-center py-8">
              <p className="text-secondary-light dark:text-secondary-dark">No recipes yet. Create your first recipe!</p>
            </div>
          ) : (
            recipes.map((recipe) => (
              <Link
                key={recipe._id}
                to={`/recipes/${recipe._id}`}
                className="block rounded-[2rem] border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark p-6 shadow-[0_16px_40px_rgba(15,23,42,0.08)] transition-colors hover:border-primary-light dark:hover:border-primary-dark"
              >
                <h2 className="text-xl font-semibold text-text-light dark:text-text-dark mb-2">{recipe.title}</h2>
                <p className="text-secondary-light dark:text-secondary-dark mb-4">{recipe.description}</p>
                <div className="flex flex-wrap gap-2 text-xs text-secondary-light dark:text-secondary-dark">
                  <span>{recipe.cuisine}</span>
                  <span>{recipe.servings} servings</span>
                  <span>{recipe.prepTime} min prep</span>
                  <span>{recipe.cookTime} min cook</span>
                  <span>{recipe.isPublic ? 'Public' : 'Private'}</span>
                </div>
                <p className="mt-4 text-xs text-secondary-light dark:text-secondary-dark">Created by: {getCreatorLabel(recipe.createdBy)}</p>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

export default RecipesList