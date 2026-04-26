import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import axios from 'axios'
import Navigation from '../components/Navigation'

const units = ['Teaspoon', 'Tablespoon', 'Cup', 'Gram', 'Kilogram', 'Milliliter', 'Liter', 'Piece']
const cuisines = ['Italian', 'Seafood', 'Middle Eastern', 'Asian', 'American', 'Mexican', 'Indian', 'Mediterranean', 'Other']
const yesNoOptions = ['Yes', 'No']

const defaultRecipe = {
  title: '',
  description: '',
  ingredients: [{ name: '', quantity: '', unit: 'Teaspoon' }],
  instructions: [''],
  prepTime: '',
  cookTime: '',
  servings: '',
  cuisine: cuisines[0],
  isPublic: 'Yes',
}

const FormField = ({ label, children }) => (
  <label className="block text-sm font-medium text-text-light dark:text-text-dark">
    {label}
    <div className="mt-2">{children}</div>
  </label>
)

function RecipeForm() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const [form, setForm] = useState(defaultRecipe)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(isEdit)
  const navigate = useNavigate()

  useEffect(() => {
    if (!isEdit) return

    const loadRecipe = async () => {
      try {
        const token = localStorage.getItem('token')
        const response = await axios.get(`http://localhost:5000/api/recipes/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })
        const recipe = response.data
        setForm({
          title: recipe.title || '',
          description: recipe.description || '',
          ingredients: recipe.ingredients?.length ? recipe.ingredients.map((ingredient) => ({
            name: ingredient.name || '',
            quantity: ingredient.quantity?.toString() || '',
            unit: ingredient.unit || 'Teaspoon',
          })) : [{ name: '', quantity: '', unit: 'Teaspoon' }],
          prepTime: recipe.prepTime?.toString() || '',
          cookTime: recipe.cookTime?.toString() || '',
          servings: recipe.servings?.toString() || '',
          cuisine: recipe.cuisine || cuisines[0],
          isPublic: recipe.isPublic ? 'Yes' : 'No',
          instructions: recipe.instructions?.length ? recipe.instructions : [''],
        })
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load recipe for editing')
      } finally {
        setLoading(false)
      }
    }

    loadRecipe()
  }, [id, isEdit])

  const addIngredient = () => {
    setForm({
      ...form,
      ingredients: [...form.ingredients, { name: '', quantity: '', unit: 'Teaspoon' }]
    })
  }

  const removeIngredient = (index) => {
    setForm({
      ...form,
      ingredients: form.ingredients.filter((_, i) => i !== index)
    })
  }

  const updateIngredient = (index, field, value) => {
    const updatedIngredients = form.ingredients.map((ing, i) =>
      i === index ? { ...ing, [field]: value } : ing
    )
    setForm({ ...form, ingredients: updatedIngredients })
  }

  const addInstruction = () => {
    setForm({
      ...form,
      instructions: [...form.instructions, '']
    })
  }

  const removeInstruction = (index) => {
    setForm({
      ...form,
      instructions: form.instructions.filter((_, i) => i !== index)
    })
  }

  const updateInstruction = (index, value) => {
    const updatedInstructions = form.instructions.map((ins, i) =>
      i === index ? value : ins
    )
    setForm({ ...form, instructions: updatedInstructions })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    try {
      const token = localStorage.getItem('token')
      const recipeData = {
        title: form.title,
        description: form.description,
        ingredients: form.ingredients.map(ing => ({
          name: ing.name,
          quantity: parseFloat(ing.quantity),
          unit: ing.unit,
        })),
        prepTime: parseInt(form.prepTime),
        cookTime: parseInt(form.cookTime),
        servings: parseInt(form.servings),
        cuisine: form.cuisine,
        instructions: form.instructions.filter(step => step.trim() !== ''),
        isPublic: form.isPublic === 'Yes',
      }

      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }

      if (isEdit) {
        await axios.put(`http://localhost:5000/api/recipes/${id}`, recipeData, config)
        navigate(`/recipes/${id}`)
      } else {
        await axios.post('http://localhost:5000/api/recipes', recipeData, config)
        navigate('/recipes')
      }
    } catch (err) {
      const message = err.response?.data?.message || err.message || 'Could not save recipe.'
      setError(message)
      console.error('Error saving recipe:', err)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background-light dark:bg-background-dark flex items-center justify-center transition-colors">
        <p className="text-secondary-light dark:text-secondary-dark">Loading recipe...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark transition-colors">
      <Navigation />
      <div className="mx-auto max-w-4xl px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-semibold text-text-light dark:text-text-dark">{isEdit ? 'Edit Recipe' : 'Add New Recipe'}</h1>
          <p className="mt-2 text-secondary-light dark:text-secondary-dark">{isEdit ? 'Update the recipe details and save your changes.' : 'Fill in the details for your new recipe.'}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="rounded-2xl bg-red-500/20 border border-red-500 text-red-700 px-4 py-3 text-sm">
              {error}
            </div>
          )}
          <div className="rounded-[2rem] border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark p-8 shadow-[0_16px_40px_rgba(15,23,42,0.08)] transition-colors">
            <FormField label="Recipe title">
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full rounded-2xl border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark px-4 py-3 text-text-light dark:text-text-dark focus:border-primary-light dark:focus:border-primary-dark focus:outline-none transition-colors"
                required
              />
            </FormField>
            <FormField label="Description">
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full rounded-2xl border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark px-4 py-3 text-text-light dark:text-text-dark focus:border-primary-light dark:focus:border-primary-dark focus:outline-none transition-colors"
                rows="3"
                required
              />
            </FormField>
            <FormField label="Ingredients">
              <div className="space-y-3">
                {form.ingredients.map((ingredient, index) => (
                  <div key={index} className="flex gap-3 items-end">
                    <div className="flex-1">
                      <input
                        value={ingredient.name}
                        onChange={(e) => updateIngredient(index, 'name', e.target.value)}
                        className="w-full rounded-2xl border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark px-4 py-3 text-text-light dark:text-text-dark focus:border-primary-light dark:focus:border-primary-dark focus:outline-none transition-colors"
                        placeholder="Ingredient name"
                        required
                      />
                    </div>
                    <div className="w-24">
                      <input
                        type="number"
                        step="0.1"
                        value={ingredient.quantity}
                        onChange={(e) => updateIngredient(index, 'quantity', e.target.value)}
                        className="w-full rounded-2xl border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark px-4 py-3 text-text-light dark:text-text-dark focus:border-primary-light dark:focus:border-primary-dark focus:outline-none transition-colors"
                        placeholder="Qty"
                        required
                      />
                    </div>
                    <div className="w-32">
                      <select
                        value={ingredient.unit}
                        onChange={(e) => updateIngredient(index, 'unit', e.target.value)}
                        className="w-full rounded-2xl border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark px-4 py-3 text-text-light dark:text-text-dark focus:border-primary-light dark:focus:border-primary-dark focus:outline-none transition-colors"
                      >
                        {units.map((unit) => (
                          <option key={unit} value={unit}>{unit}</option>
                        ))}
                      </select>
                    </div>
                    {form.ingredients.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeIngredient(index)}
                        className="px-3 py-3 text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 transition-colors"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={addIngredient}
                  className="px-4 py-2 text-primary-light dark:text-primary-dark hover:opacity-80 text-sm font-medium transition-colors"
                >
                  + Add Ingredient
                </button>
              </div>
            </FormField>
            <div className="grid gap-4 lg:grid-cols-3">
              <FormField label="Cuisine">
                <select
                  value={form.cuisine}
                  onChange={(e) => setForm({ ...form, cuisine: e.target.value })}
                  className="w-full rounded-2xl border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark px-4 py-3 text-text-light dark:text-text-dark focus:border-primary-light dark:focus:border-primary-dark focus:outline-none transition-colors"
                >
                  {cuisines.map((option) => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </FormField>
            </div>
            <div className="grid gap-4 lg:grid-cols-3">
              <FormField label="Prep time (min)">
                <input
                  type="number"
                  value={form.prepTime}
                  onChange={(e) => setForm({ ...form, prepTime: e.target.value })}
                  className="w-full rounded-2xl border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark px-4 py-3 text-text-light dark:text-text-dark focus:border-primary-light dark:focus:border-primary-dark focus:outline-none transition-colors"
                />
              </FormField>
              <FormField label="Cook time (min)">
                <input
                  type="number"
                  value={form.cookTime}
                  onChange={(e) => setForm({ ...form, cookTime: e.target.value })}
                  className="w-full rounded-2xl border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark px-4 py-3 text-text-light dark:text-text-dark focus:border-primary-light dark:focus:border-primary-dark focus:outline-none transition-colors"
                />
              </FormField>
              <FormField label="Servings">
                <input
                  value={form.servings}
                  onChange={(e) => setForm({ ...form, servings: e.target.value })}
                  className="w-full rounded-2xl border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark px-4 py-3 text-text-light dark:text-text-dark focus:border-primary-light dark:focus:border-primary-dark focus:outline-none transition-colors"
                />
              </FormField>
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
              <FormField label="Visibility">
                <div className="flex gap-6 mt-1">
                  <label className="flex items-center gap-2 cursor-pointer group">
                    <input
                      type="radio"
                      name="isPublic"
                      value="Yes"
                      checked={form.isPublic === 'Yes'}
                      onChange={(e) => setForm({ ...form, isPublic: e.target.value })}
                      className="w-5 h-5 border-2 border-secondary-light dark:border-secondary-dark text-primary-light dark:text-primary-dark focus:ring-primary-light dark:focus:ring-primary-dark transition-colors"
                    />
                    <span className="text-text-light dark:text-text-dark group-hover:opacity-80 transition-opacity">Public</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer group">
                    <input
                      type="radio"
                      name="isPublic"
                      value="No"
                      checked={form.isPublic === 'No'}
                      onChange={(e) => setForm({ ...form, isPublic: e.target.value })}
                      className="w-5 h-5 border-2 border-secondary-light dark:border-secondary-dark text-primary-light dark:text-text-dark focus:ring-primary-light dark:focus:ring-primary-dark transition-colors"
                    />
                    <span className="text-text-light dark:text-text-dark group-hover:opacity-80 transition-opacity">Private</span>
                  </label>
                </div>
              </FormField>
            </div>
            
            <FormField label="Instructions">
              <div className="space-y-3">
                {form.instructions.map((step, index) => (
                  <div key={index} className="flex gap-3 items-start">
                    <div className="flex-none pt-3 text-sm font-medium text-secondary-light dark:text-secondary-dark w-6">
                      {index + 1}.
                    </div>
                    <div className="flex-1">
                      <textarea
                        value={step}
                        onChange={(e) => updateInstruction(index, e.target.value)}
                        className="w-full rounded-2xl border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark px-4 py-3 text-text-light dark:text-text-dark focus:border-primary-light dark:focus:border-primary-dark focus:outline-none transition-colors"
                        placeholder={`Step ${index + 1}`}
                        rows="2"
                        required
                      />
                    </div>
                    {form.instructions.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeInstruction(index)}
                        className="px-3 py-3 text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 transition-colors"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={addInstruction}
                  className="px-4 py-2 text-primary-light dark:text-primary-dark hover:opacity-80 text-sm font-medium transition-colors"
                >
                  + Add Step
                </button>
              </div>
            </FormField>
          </div>

          <div className="flex gap-4">
            <button type="submit" className="inline-flex rounded-full bg-primary-light dark:bg-primary-dark hover:opacity-90 px-6 py-3 text-sm font-semibold text-text-light dark:text-text-dark transition">
              Save Recipe
            </button>
            <button
              type="button"
              onClick={() => navigate('/recipes')}
              className="inline-flex rounded-full border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark px-6 py-3 text-sm font-semibold text-text-light dark:text-text-dark transition hover:opacity-80"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default RecipeForm