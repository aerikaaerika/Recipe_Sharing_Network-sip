import React, { useEffect, useMemo, useState } from "react";
import { Search, Heart, Plus, Clock3, Users, ChefHat, CalendarDays, ShoppingBasket, Leaf, X, ArrowRight, BookmarkCheck, Utensils, Sparkles, SlidersHorizontal } from "lucide-react";

const API = "http://localhost:5000/api";
const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };

function App() {
  const [recipes, setRecipes] = useState([]);
  const [query, setQuery] = useState("");
  const [ingredientQuery, setIngredientQuery] = useState("");
  const [diet, setDiet] = useState("all");
  const [tab, setTab] = useState("discover");
  const [favorites, setFavorites] = useState(() => read("rsn-favorites", []));
  const [planner, setPlanner] = useState(() => read("rsn-planner", {}));
  const [selected, setSelected] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [ranked, setRanked] = useState(null);
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const r = await fetch(`${API}/recipes`);
      if (!r.ok) throw new Error("API unavailable");
      setRecipes(await r.json());
    } catch { setNotice("Could not reach the API. Start the server in a second terminal."); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);
  useEffect(() => localStorage.setItem("rsn-favorites", JSON.stringify(favorites)), [favorites]);
  useEffect(() => localStorage.setItem("rsn-planner", JSON.stringify(planner)), [planner]);

  const visible = useMemo(() => {
    let list = ranked ?? recipes;
    if (tab === "saved") list = list.filter(r => favorites.includes(r._id));
    if (diet !== "all") list = list.filter(r => (r.tags || []).includes(diet));
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(r => r.title.toLowerCase().includes(q) || r.cuisine?.toLowerCase().includes(q) || (r.ingredients || []).some(i => i.name.toLowerCase().includes(q)));
    }
    return list;
  }, [recipes, ranked, tab, favorites, diet, query]);

  const toggleFavorite = id => setFavorites(v => v.includes(id) ? v.filter(x => x !== id) : [...v, id]);
  const runIngredientSearch = async e => {
    e?.preventDefault();
    if (!ingredientQuery.trim()) { setRanked(null); return; }
    try {
      const r = await fetch(`${API}/recipes/ingredient-search?ingredients=${encodeURIComponent(ingredientQuery)}`);
      setRanked(await r.json()); setTab("discover"); setQuery("");
    } catch { setNotice("Ingredient search failed. Check that the API is running."); }
  };
  const addToPlan = (day, recipe) => setPlanner(p => ({ ...p, [day]: [...(p[day] || []), recipe._id] }));
  const removeFromPlan = (day, index) => setPlanner(p => ({ ...p, [day]: (p[day] || []).filter((_, i) => i !== index) }));
  const plannedRecipes = Object.values(planner).flat().map(id => recipes.find(r => r._id === id)).filter(Boolean);
  const grocery = useMemo(() => {
    const map = new Map();
    plannedRecipes.forEach(r => (r.ingredients || []).forEach(i => {
      const key = i.name.trim().toLowerCase();
      if (!map.has(key)) map.set(key, { name: i.name, quantities: [] });
      if (i.quantity && !map.get(key).quantities.includes(i.quantity)) map.get(key).quantities.push(i.quantity);
    }));
    return [...map.values()];
  }, [planner, recipes]);

  const createRecipe = async data => {
    try {
      const r = await fetch(`${API}/recipes`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      const result = await r.json();
      if (!r.ok) throw new Error(result.message || "Could not save recipe");
      setRecipes(v => [result, ...v]); setShowForm(false); setSelected(result); setNotice("Your recipe was shared!");
    } catch (e) { setNotice(e.message); }
  };

  return <div className="app-shell">
    <header className="topbar">
      <a className="brand" href="#" onClick={() => { setTab("discover"); setRanked(null); }}><span className="brand-mark"><ChefHat size={22}/></span><span>gather<span className="amp">&</span>graze<small>THE RECIPE COMMUNITY</small></span></a>
      <nav className="nav">
        <button className={tab === "discover" ? "active" : ""} onClick={() => {setTab("discover");setRanked(null);}}>Discover</button>
        <button className={tab === "planner" ? "active" : ""} onClick={() => setTab("planner")}>Meal planner</button>
        <button className={tab === "saved" ? "active" : ""} onClick={() => setTab("saved")}>Saved recipes</button>
        <button className={tab === "grocery" ? "active" : ""} onClick={() => setTab("grocery")}>Grocery list</button>
      </nav>
      <button className="share-btn" onClick={() => setShowForm(true)}><Plus size={17}/> Share a recipe</button>
    </header>

    {notice && <div className="notice" role="status">{notice}<button onClick={() => setNotice("")}><X size={15}/></button></div>}

    {tab === "discover" && <main>
      <section className="hero">
        <div className="hero-copy"><div className="eyebrow"><Sparkles size={14}/> GOOD FOOD, SHARED</div><h1>Find your next<br/><em>favourite</em> meal.</h1><p>Discover recipes from home cooks, make something lovely, and share it with the community.</p>
          <form className="searchbar" onSubmit={e => {e.preventDefault();setRanked(null);}}><Search size={19}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search recipes, ingredients, cuisine..."/><button>Search</button></form>
        </div>
        <div className="hero-image"><img src="https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=1200" alt="Fresh colourful meal bowl"/><div className="image-note"><span>✳</span><div><b>Cook something good</b><small>One recipe at a time</small></div></div></div>
      </section>

      <section className="ingredient-panel">
        <div className="ingredient-icon"><Leaf size={23}/></div><div className="ingredient-text"><h3>What's in your kitchen?</h3><p>Enter ingredients you already have. We'll find recipes with the best match.</p></div>
        <form onSubmit={runIngredientSearch} className="ingredient-form"><input value={ingredientQuery} onChange={e => setIngredientQuery(e.target.value)} placeholder="e.g. tomato, pasta, garlic"/><button>Find recipes <ArrowRight size={16}/></button></form>
      </section>

      <section className="section-head"><div><div className="eyebrow">A LITTLE INSPIRATION</div><h2>{ranked ? "Your ingredient matches" : "Explore recipes"}</h2>{ranked && <p className="muted">Ranked by how many of your ingredients each recipe uses.</p>}</div><div className="filters"><SlidersHorizontal size={16}/><select value={diet} onChange={e => setDiet(e.target.value)}><option value="all">All diets</option><option value="vegan">Vegan</option><option value="vegetarian">Vegetarian</option><option value="gluten-free">Gluten-free</option></select></div></section>
      {loading ? <div className="empty">Loading delicious ideas...</div> : visible.length === 0 ? <div className="empty">No recipes found. Try another search or share the first recipe!</div> :
      <div className="recipe-grid">{visible.map(recipe => <RecipeCard key={recipe._id} recipe={recipe} favorite={favorites.includes(recipe._id)} onFavorite={toggleFavorite} onOpen={setSelected} ranked={!!ranked}/>)}</div>}
    </main>}

    {tab === "planner" && <main className="inner-page"><div className="page-intro"><div className="eyebrow">PLAN AHEAD, EAT WELL</div><h1>Your weekly <em>meal plan</em></h1><p>Choose a recipe for each day. Your grocery list updates automatically.</p></div><div className="week-grid">{days.map(day => <div className="day-card" key={day}><h3>{day}</h3>{(planner[day] || []).map((id, i) => {const r=recipes.find(x=>x._id===id);return r ? <div className="planned" key={`${id}-${i}`}><img src={r.image} alt=""/><span>{r.title}</span><button onClick={()=>removeFromPlan(day,i)} aria-label="Remove"><X size={14}/></button></div> : null;})}<select defaultValue="" onChange={e => {const r=recipes.find(x=>x._id===e.target.value);if(r)addToPlan(day,r);e.target.value="";}}><option value="" disabled>+ Add a recipe</option>{recipes.map(r=><option key={r._id} value={r._id}>{r.title}</option>)}</select></div>)}</div><p className="planner-tip"><CalendarDays size={17}/> Tip: add recipes to your week and visit Grocery List to see everything you need.</p></main>}

    {tab === "grocery" && <main className="inner-page"><div className="page-intro"><div className="eyebrow">YOUR KITCHEN CHECKLIST</div><h1>Grocery <em>list</em></h1><p>Ingredients from all recipes in your weekly meal plan, combined by ingredient.</p></div><div className="grocery-card"><div className="grocery-title"><ShoppingBasket size={22}/><div><h2>Shopping essentials</h2><p>{grocery.length} ingredients · {plannedRecipes.length} planned recipes</p></div></div>{grocery.length ? grocery.map(item=><label className="grocery-row" key={item.name}><input type="checkbox"/><span>{item.name}</span><small>{item.quantities.join(" + ")}</small></label>) : <div className="empty">Your list is empty. Add recipes in the Meal Planner first.</div>}</div></main>}

    {tab === "saved" && <main className="inner-page"><div className="page-intro"><div className="eyebrow">YOUR PERSONAL COOKBOOK</div><h1>Saved <em>recipes</em></h1><p>All the recipes you want to come back to.</p></div>{visible.length ? <div className="recipe-grid">{visible.map(r=><RecipeCard key={r._id} recipe={r} favorite onFavorite={toggleFavorite} onOpen={setSelected}/>)}</div> : <div className="empty">No saved recipes yet. Tap the heart on a recipe to keep it here.</div>}</main>}

    <footer><div className="brand footer-brand"><span className="brand-mark"><ChefHat size={20}/></span><span>gather<span className="amp">&</span>graze<small>THE RECIPE COMMUNITY</small></span></div><p>Made for people who believe good food is better when shared.</p><span>© 2026 Gather & Graze</span></footer>

    {selected && <RecipeModal recipe={selected} onClose={()=>setSelected(null)} onFavorite={toggleFavorite} favorite={favorites.includes(selected._id)} onPlan={addToPlan}/>}
    {showForm && <RecipeForm onClose={()=>setShowForm(false)} onSubmit={createRecipe}/>}
  </div>;
}

function RecipeCard({recipe, favorite, onFavorite, onOpen, ranked}) {
  return <article className="recipe-card"><div className="card-image" onClick={()=>onOpen(recipe)}><img src={recipe.image || "https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=800"} alt={recipe.title}/><span className="cuisine-pill">{recipe.cuisine || "Homemade"}</span><button className={`heart ${favorite?"hearted":""}`} onClick={e=>{e.stopPropagation();onFavorite(recipe._id);}} aria-label="Save recipe"><Heart size={18} fill={favorite?"currentColor":"none"}/></button></div><div className="card-body"><div className="card-meta"><span><Clock3 size={14}/>{recipe.cookTime} min</span><span><Users size={14}/>{recipe.servings} servings</span></div><h3 onClick={()=>onOpen(recipe)}>{recipe.title}</h3><p>{recipe.description}</p>{ranked && <div className="match"><b>{recipe.matchPercentage}% match</b><span>{recipe.matchCount} ingredients matched</span></div>}<div className="card-bottom"><div className="tags">{(recipe.tags||[]).slice(0,2).map(t=><span key={t}>{t}</span>)}</div><button onClick={()=>onOpen(recipe)}>View recipe <ArrowRight size={15}/></button></div></div></article>;
}

function RecipeModal({recipe,onClose,onFavorite,favorite,onPlan}) {
  return <div className="overlay" onMouseDown={e=>{if(e.target===e.currentTarget)onClose();}}><div className="modal recipe-modal"><button className="close" onClick={onClose}><X/></button><img className="modal-cover" src={recipe.image} alt={recipe.title}/><div className="modal-content"><div className="eyebrow">{recipe.cuisine} · {recipe.difficulty}</div><h2>{recipe.title}</h2><p>{recipe.description}</p><div className="stats"><span><Clock3 size={16}/>{recipe.cookTime} min</span><span><Users size={16}/>{recipe.servings} servings</span></div><div className="modal-actions"><button className="outline-btn" onClick={()=>onFavorite(recipe._id)}><Heart size={16} fill={favorite?"currentColor":"none"}/>{favorite?"Saved":"Save recipe"}</button><select defaultValue="" onChange={e=>{if(e.target.value)onPlan(e.target.value,recipe);e.target.value="";}}><option value="" disabled>Add to meal plan...</option>{days.map(d=><option key={d}>{d}</option>)}</select></div><div className="recipe-columns"><section><h3>Ingredients</h3>{(recipe.ingredients||[]).map((i,n)=><div className="ingredient-line" key={n}><span>{i.name}</span><b>{i.quantity}</b></div>)}</section><section><h3>Method</h3>{(recipe.steps||[]).map((s,n)=><div className="step" key={n}><b>{String(n+1).padStart(2,"0")}</b><p>{s}</p></div>)}</section></div></div></div></div>;
}

function RecipeForm({onClose,onSubmit}) {
  const [title,setTitle]=useState(""); const [description,setDescription]=useState(""); const [image,setImage]=useState(""); const [cuisine,setCuisine]=useState("Homemade"); const [cookTime,setCookTime]=useState(20); const [servings,setServings]=useState(2); const [tags,setTags]=useState("vegetarian"); const [ingredients,setIngredients]=useState([{name:"",quantity:""}]); const [steps,setSteps]=useState([""]);
  const submit=e=>{e.preventDefault();onSubmit({title,description,image,cuisine,cookTime:Number(cookTime),servings:Number(servings),difficulty:"Easy",tags:tags.split(",").map(x=>x.trim().toLowerCase()).filter(Boolean),ingredients:ingredients.filter(i=>i.name.trim()),steps:steps.filter(s=>s.trim())});};
  return <div className="overlay" onMouseDown={e=>{if(e.target===e.currentTarget)onClose();}}><form className="modal form-modal" onSubmit={submit}><button type="button" className="close" onClick={onClose}><X/></button><div className="eyebrow">PASS IT AROUND</div><h2>Share a recipe</h2><p className="muted">A few details are all it takes to inspire someone.</p><label>Recipe name<input required value={title} onChange={e=>setTitle(e.target.value)} placeholder="e.g. Sunday tomato pasta"/></label><label>Description<textarea value={description} onChange={e=>setDescription(e.target.value)} placeholder="What makes this recipe special?"/></label><div className="form-row"><label>Cuisine<input value={cuisine} onChange={e=>setCuisine(e.target.value)}/></label><label>Cook time (min)<input type="number" min="1" value={cookTime} onChange={e=>setCookTime(e.target.value)}/></label><label>Servings<input type="number" min="1" value={servings} onChange={e=>setServings(e.target.value)}/></label></div><label>Photo URL<input value={image} onChange={e=>setImage(e.target.value)} placeholder="https://..."/></label><label>Dietary tags<input value={tags} onChange={e=>setTags(e.target.value)} placeholder="vegan, gluten-free"/></label><div className="dynamic-head"><b>Ingredients</b><button type="button" onClick={()=>setIngredients(v=>[...v,{name:"",quantity:""}])}><Plus size={14}/> Add ingredient</button></div>{ingredients.map((i,n)=><div className="form-row ingredient-input" key={n}><input required placeholder="Ingredient" value={i.name} onChange={e=>setIngredients(v=>v.map((x,k)=>k===n?{...x,name:e.target.value}:x))}/><input placeholder="Quantity" value={i.quantity} onChange={e=>setIngredients(v=>v.map((x,k)=>k===n?{...x,quantity:e.target.value}:x))}/><button type="button" onClick={()=>setIngredients(v=>v.length>1?v.filter((_,k)=>k!==n):v)}><X size={16}/></button></div>)}<div className="dynamic-head"><b>Cooking steps</b><button type="button" onClick={()=>setSteps(v=>[...v,""])}><Plus size={14}/> Add step</button></div>{steps.map((s,n)=><label className="step-input" key={n}><span>Step {n+1}</span><textarea required value={s} onChange={e=>setSteps(v=>v.map((x,k)=>k===n?e.target.value:x))}/></label>)}<button className="submit-btn">Publish recipe <ArrowRight size={16}/></button></form></div>;
}
export default App;
