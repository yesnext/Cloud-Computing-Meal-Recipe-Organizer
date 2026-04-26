import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import Navigation from '../components/Navigation'

function RecipeDetail() {
  const navigate = useNavigate()
  const { id } = useParams()
  const [recipe, setRecipe] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [creatorName, setCreatorName] = useState('')
  const currentUser = JSON.parse(localStorage.getItem('user') || '{}')

  const getCreatorLabel = (createdBy) => {
    if (!createdBy) return 'Author unknown'
    const creatorId = typeof createdBy === 'object' ? createdBy._id?.toString() || createdBy.toString() : createdBy.toString()
    if (creatorId === currentUser.id) return 'You'
    return creatorName || `User ${creatorId}`
  }

  useEffect(() => {
    const fetchRecipe = async () => {
      try {
        const token = localStorage.getItem('token')
        const response = await axios.get(`http://localhost:5000/api/recipes/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })
        const fetchedRecipe = response.data
        setRecipe(fetchedRecipe)

        const creatorId = typeof fetchedRecipe.createdBy === 'object' ? fetchedRecipe.createdBy._id?.toString() || fetchedRecipe.createdBy.toString() : fetchedRecipe.createdBy
        if (!creatorId) {
          setCreatorName('Author unknown')
        } else if (creatorId === currentUser.id) {
          setCreatorName('You')
        } else {
          try {
            const creatorRes = await axios.get(`http://localhost:5000/api/users/id/${creatorId}`, {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            })
            setCreatorName(creatorRes.data?.name || `User ${creatorId}`)
          } catch (err) {
            setCreatorName(`User ${creatorId}`)
          }
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load recipe details')
        console.error('Error fetching recipe detail:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchRecipe()
  }, [id])

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark transition-colors">
      <Navigation />
      <div className="mx-auto max-w-5xl px-6 py-8">
        <div className="mb-8 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold text-text-light dark:text-text-dark">Recipe Details</h1>
            <p className="text-secondary-light dark:text-secondary-dark">View the full recipe information below.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {recipe && (() => {
              const creatorId = typeof recipe.createdBy === 'object' ? recipe.createdBy._id?.toString() || recipe.createdBy.toString() : recipe.createdBy?.toString()
              if (creatorId === currentUser.id) {
                return (
                  <>
                    <Link
                      to={`/recipes/${id}/edit`}
                      className="rounded-full border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark px-5 py-3 text-sm font-semibold text-text-light dark:text-text-dark hover:opacity-90 transition"
                    >
                      Edit
                    </Link>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!window.confirm('Delete this recipe?')) return
                        try {
                          const token = localStorage.getItem('token')
                          await axios.delete(`http://localhost:5000/api/recipes/${id}`, {
                            headers: {
                              Authorization: `Bearer ${token}`,
                            },
                          })
                          navigate('/recipes')
                        } catch (err) {
                          setError(err.response?.data?.message || 'Could not delete recipe')
                        }
                      }}
                      className="rounded-full bg-red-500 text-white px-5 py-3 text-sm font-semibold hover:opacity-90 transition"
                    >
                      Delete
                    </button>
                  </>
                )
              }
              return null
            })()}
            <Link
              to="/recipes"
              className="rounded-full bg-primary-light dark:bg-primary-dark px-5 py-3 text-sm font-semibold text-text-light dark:text-text-dark hover:opacity-90 transition"
            >
              Back to Recipes
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="rounded-[2rem] border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark p-10 text-center">
            <p className="text-secondary-light dark:text-secondary-dark">Loading recipe...</p>
          </div>
        ) : error ? (
          <div className="rounded-[2rem] border border-red-500 bg-red-50 dark:bg-red-900/20 p-8 text-center">
            <p className="text-red-600 dark:text-red-300">{error}</p>
          </div>
        ) : recipe ? (
          <div className="rounded-[2rem] border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark p-8 shadow-[0_16px_40px_rgba(15,23,42,0.08)]">
            <div className="space-y-6">
              <div>
                <h2 className="text-4xl font-semibold text-text-light dark:text-text-dark">{recipe.title}</h2>
                <p className="mt-3 text-lg text-secondary-light dark:text-secondary-dark">{recipe.description || 'No description provided.'}</p>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-3 rounded-3xl bg-surface-light dark:bg-surface-dark p-6">
                  <h3 className="text-xl font-semibold text-text-light dark:text-text-dark">Details</h3>
                  <p className="text-secondary-light dark:text-secondary-dark">Created by: <span className="font-semibold text-text-light dark:text-text-dark">{getCreatorLabel(recipe.createdBy)}</span></p>
                  <p className="text-secondary-light dark:text-secondary-dark">Cuisine: <span className="font-semibold text-text-light dark:text-text-dark">{recipe.cuisine}</span></p>
                  <p className="text-secondary-light dark:text-secondary-dark">Servings: <span className="font-semibold text-text-light dark:text-text-dark">{recipe.servings}</span></p>
                  <p className="text-secondary-light dark:text-secondary-dark">Prep Time: <span className="font-semibold text-text-light dark:text-text-dark">{recipe.prepTime} minutes</span></p>
                  <p className="text-secondary-light dark:text-secondary-dark">Cook Time: <span className="font-semibold text-text-light dark:text-text-dark">{recipe.cookTime} minutes</span></p>
                  <p className="text-secondary-light dark:text-secondary-dark">Visibility: <span className="font-semibold text-text-light dark:text-text-dark">{recipe.isPublic ? 'Public' : 'Private'}</span></p>
                </div>
                <div className="space-y-3 rounded-3xl bg-surface-light dark:bg-surface-dark p-6">
                  <h3 className="text-xl font-semibold text-text-light dark:text-text-dark">Meta</h3>
                  <p className="text-secondary-light dark:text-secondary-dark">Created At: <span className="font-semibold text-text-light dark:text-text-dark">{new Date(recipe.createdAt).toLocaleDateString()}</span></p>
                  <p className="text-secondary-light dark:text-secondary-dark">Updated At: <span className="font-semibold text-text-light dark:text-text-dark">{new Date(recipe.updatedAt).toLocaleDateString()}</span></p>
                </div>
              </div>

              <div className="space-y-6">
                <div className="rounded-3xl bg-surface-light dark:bg-surface-dark p-6">
                  <h3 className="text-2xl font-semibold text-text-light dark:text-text-dark mb-4">Ingredients</h3>
                  {recipe.ingredients?.length ? (
                    <ul className="space-y-3 text-secondary-light dark:text-secondary-dark">
                      {recipe.ingredients.map((ingredient, index) => (
                        <li key={index} className="rounded-2xl border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark p-4">
                          <span className="font-semibold text-text-light dark:text-text-dark">{ingredient.name}</span>
                          <span className="ml-2">- {ingredient.quantity} {ingredient.unit}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-secondary-light dark:text-secondary-dark">No ingredients added.</p>
                  )}
                </div>

                <div className="rounded-3xl bg-surface-light dark:bg-surface-dark p-6">
                  <h3 className="text-2xl font-semibold text-text-light dark:text-text-dark mb-4">Instructions</h3>
                  {recipe.instructions?.length ? (
                    <ol className="space-y-4 text-secondary-light dark:text-secondary-dark list-decimal list-inside">
                      {recipe.instructions.map((step, index) => (
                        <li key={index} className="rounded-2xl border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark p-4 pl-6 relative">
                          <span className="absolute left-4 top-4 font-bold text-primary-light dark:text-primary-dark">{index + 1}.</span>
                          <p className="ml-4">{step}</p>
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <p className="text-secondary-light dark:text-secondary-dark">No instructions added.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}

export default RecipeDetail
