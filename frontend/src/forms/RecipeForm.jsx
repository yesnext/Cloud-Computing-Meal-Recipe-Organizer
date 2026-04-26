import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Navigation from '../components/Navigation'

const units = ['Teaspoon', 'Tablespoon', 'Cup', 'Gram', 'No. of']
const cuisines = ['Italian', 'Seafood', 'Tabee5', 'Mexican', 'Mediterranean']
const yesNoOptions = ['Yes', 'No']

const defaultRecipe = {
  title: '',
  description: '',
  ingredients: '',
  quantity: '',
  unit: units[0],
  prepTime: '',
  cookTime: '',
  servings: '',
  cuisine: cuisines[0],
  createdBy: '',
  isPublic: yesNoOptions[0],
}

function RecipeForm() {
  const [form, setForm] = useState(defaultRecipe)
  const navigate = useNavigate()

  const handleSubmit = (e) => {
    e.preventDefault()
    // In real app, POST to /api/recipes
    console.log('Submitting recipe:', form)
    navigate('/recipes')
  }

  const FormField = ({ label, children }) => (
    <label className="block text-sm font-medium text-text-light dark:text-text-dark">
      {label}
      <div className="mt-2">{children}</div>
    </label>
  )

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark transition-colors">
      <Navigation />
      <div className="mx-auto max-w-4xl px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-semibold text-text-light dark:text-text-dark">Add New Recipe</h1>
          <p className="mt-2 text-secondary-light dark:text-secondary-dark">Fill in the details for your new recipe.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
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
            <div className="grid gap-4 lg:grid-cols-2">
              <FormField label="Ingredients">
                <input
                  value={form.ingredients}
                  onChange={(e) => setForm({ ...form, ingredients: e.target.value })}
                  className="w-full rounded-2xl border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark px-4 py-3 text-text-light dark:text-text-dark focus:border-primary-light dark:focus:border-primary-dark focus:outline-none transition-colors"
                  placeholder="Comma-separated"
                />
              </FormField>
              <FormField label="Quantity">
                <input
                  value={form.quantity}
                  onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                  className="w-full rounded-2xl border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark px-4 py-3 text-text-light dark:text-text-dark focus:border-primary-light dark:focus:border-primary-dark focus:outline-none transition-colors"
                />
              </FormField>
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
              <FormField label="Unit">
                <select
                  value={form.unit}
                  onChange={(e) => setForm({ ...form, unit: e.target.value })}
                  className="w-full rounded-2xl border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark px-4 py-3 text-text-light dark:text-text-dark focus:border-primary-light dark:focus:border-primary-dark focus:outline-none transition-colors"
                >
                  {units.map((option) => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </FormField>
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
              <FormField label="Created by">
                <input
                  value={form.createdBy}
                  onChange={(e) => setForm({ ...form, createdBy: e.target.value })}
                  className="w-full rounded-2xl border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark px-4 py-3 text-text-light dark:text-text-dark focus:border-primary-light dark:focus:border-primary-dark focus:outline-none transition-colors"
                />
              </FormField>
              <FormField label="Public">
                <select
                  value={form.isPublic}
                  onChange={(e) => setForm({ ...form, isPublic: e.target.value })}
                  className="w-full rounded-2xl border border-secondary-light dark:border-secondary-dark bg-background-light dark:bg-background-dark px-4 py-3 text-text-light dark:text-text-dark focus:border-primary-light dark:focus:border-primary-dark focus:outline-none transition-colors"
                >
                  {yesNoOptions.map((option) => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </FormField>
            </div>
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