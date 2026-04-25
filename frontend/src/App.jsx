function App() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-10 sm:px-8 lg:px-12">
      <section className="rounded-[2rem] bg-gradient-to-br from-slate-900 via-indigo-900 to-blue-700 p-10 text-white shadow-[0_24px_80px_rgba(17,40,93,0.18)] sm:p-14">
        <div className="max-w-3xl space-y-6">
          <p className="text-sm uppercase tracking-[0.24em] text-slate-200/80">Meal planner + recipe book</p>
          <h1 className="text-4xl font-semibold leading-tight sm:text-5xl">Plan meals, save recipes, and organize every bite.</h1>
          <p className="max-w-2xl text-lg leading-8 text-slate-100/90">
            Create your weekly menu, bookmark favorite recipes, and keep meal ideas in one beautifully simple dashboard.
          </p>
        </div>

        <div className="mt-10 flex flex-col gap-4 sm:flex-row">
          <button className="inline-flex items-center justify-center rounded-full bg-white px-7 py-3 text-sm font-semibold text-slate-900 shadow-lg shadow-slate-900/10 transition hover:-translate-y-0.5 hover:bg-slate-100">
            Start a meal plan
          </button>
          <a href="#features" className="inline-flex items-center justify-center rounded-full border border-white/30 px-7 py-3 text-sm font-semibold text-white transition hover:border-white hover:bg-white/10">
            Explore recipes
          </a>
        </div>
      </section>

      <div className="mt-10 grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <article className="rounded-[2rem] border border-slate-200/70 bg-white/90 p-8 shadow-[0_16px_36px_rgba(15,23,42,0.08)]">
          <h2 className="text-2xl font-semibold text-slate-900">Meal Planner</h2>
          <p className="mt-4 text-slate-600 leading-7">
            Build a weekly plan with breakfast, lunch, dinner, and snacks. Keep track of your favorite recipes and automatically see your menu at a glance.
          </p>

          <div className="mt-8 space-y-4">
            <div className="rounded-3xl bg-slate-50 p-5">
              <p className="font-semibold text-slate-900">Weekly planning</p>
              <p className="mt-1 text-slate-500">Save multiple weekly menus and revisit them anytime.</p>
            </div>
            <div className="rounded-3xl bg-slate-50 p-5">
              <p className="font-semibold text-slate-900">Recipe library</p>
              <p className="mt-1 text-slate-500">Store recipes with ingredients, instructions, and meal tags.</p>
            </div>
            <div className="rounded-3xl bg-slate-50 p-5">
              <p className="font-semibold text-slate-900">Smart shopping</p>
              <p className="mt-1 text-slate-500">Turn plans into ingredient lists for easier grocery trips.</p>
            </div>
          </div>
        </article>

        <article id="features" className="rounded-[2rem] border border-slate-200/70 bg-white/90 p-8 shadow-[0_16px_36px_rgba(15,23,42,0.08)]">
          <h2 className="text-2xl font-semibold text-slate-900">Recipe Book Preview</h2>
          <p className="mt-4 text-slate-600 leading-7">Quick access to your next favorite meal ideas with clear categories and notes.</p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="rounded-3xl bg-gradient-to-br from-slate-50 to-slate-100 p-6">
              <h3 className="text-xl font-semibold text-slate-900">Summer Buddha Bowl</h3>
              <p className="mt-2 text-slate-500">Fresh, colorful, and easy to customize.</p>
            </div>
            <div className="rounded-3xl bg-gradient-to-br from-slate-50 to-slate-100 p-6">
              <h3 className="text-xl font-semibold text-slate-900">One-Pan Herb Chicken</h3>
              <p className="mt-2 text-slate-500">Simple dinner with a balanced pantry-style flavor.</p>
            </div>
          </div>
        </article>
      </div>

      <footer className="mt-10 border-t border-slate-200/70 pt-6 text-center text-sm text-slate-500">
        Made for meal planning, recipe organization, and a clean food-dashboard experience.
      </footer>
    </div>
  );
}

export default App;
