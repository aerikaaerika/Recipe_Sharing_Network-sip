import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import Recipe from "./models/Recipe.js";
import { demoRecipes } from "./data/demoRecipes.js";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json({ limit: "2mb" }));

let memoryRecipes = demoRecipes.map((r, i) => ({ ...r, _id: `demo-${i + 1}`, createdAt: new Date() }));
let useMongo = false;

const normalize = (s) => String(s || "").trim().toLowerCase();
const getAll = async () => useMongo ? await Recipe.find().sort({ createdAt: -1 }) : memoryRecipes;

app.get("/api/health", (_req, res) => res.json({ status: "ok", database: useMongo ? "MongoDB" : "demo-memory" }));

app.get("/api/recipes", async (req, res) => {
  try {
    let recipes = await getAll();
    const q = normalize(req.query.q);
    const cuisine = normalize(req.query.cuisine);
    const dietary = normalize(req.query.dietary);
    if (q) recipes = recipes.filter(r =>
      normalize(r.title).includes(q) || normalize(r.description).includes(q) ||
      (r.ingredients || []).some(i => normalize(i.name).includes(q)) ||
      (r.tags || []).some(t => normalize(t).includes(q))
    );
    if (cuisine && cuisine !== "all") recipes = recipes.filter(r => normalize(r.cuisine) === cuisine);
    if (dietary && dietary !== "all") recipes = recipes.filter(r => (r.tags || []).map(normalize).includes(dietary));
    res.json(recipes);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

app.get("/api/recipes/ingredient-search", async (req, res) => {
  try {
    const wanted = String(req.query.ingredients || "").split(",").map(normalize).filter(Boolean);
    if (!wanted.length) return res.json([]);
    const recipes = await getAll();
    const ranked = recipes.map(r => {
      const names = (r.ingredients || []).map(i => normalize(i.name));
      const matched = wanted.filter(w => names.some(n => n === w || n.includes(w) || w.includes(n)));
      return { ...r.toObject?.() ?? r, matchCount: matched.length, matchPercentage: Math.round(matched.length / wanted.length * 100), matchedIngredients: matched };
    }).filter(r => r.matchCount > 0).sort((a, b) => b.matchPercentage - a.matchPercentage || b.matchCount - a.matchCount);
    res.json(ranked);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

app.post("/api/recipes", async (req, res) => {
  try {
    const body = req.body;
    if (!body.title?.trim() || !Array.isArray(body.ingredients) || !body.ingredients.length || !Array.isArray(body.steps) || !body.steps.length) {
      return res.status(400).json({ message: "Title, at least one ingredient and one step are required." });
    }
    let saved;
    if (useMongo) saved = await Recipe.create(body);
    else {
      saved = { ...body, _id: `local-${Date.now()}`, createdAt: new Date() };
      memoryRecipes.unshift(saved);
    }
    res.status(201).json(saved);
  } catch (e) { res.status(400).json({ message: e.message }); }
});

app.get("/api/recipes/:id", async (req, res) => {
  try {
    const recipes = await getAll();
    const recipe = useMongo ? await Recipe.findById(req.params.id) : recipes.find(r => r._id === req.params.id);
    if (!recipe) return res.status(404).json({ message: "Recipe not found" });
    res.json(recipe);
  } catch (e) { res.status(400).json({ message: "Invalid recipe id" }); }
});

const port = process.env.PORT || 5000;
if (process.env.MONGODB_URI) {
  mongoose.connect(process.env.MONGODB_URI)
    .then(() => { useMongo = true; console.log("MongoDB connected"); })
    .catch(err => console.warn("MongoDB unavailable; using demo memory data:", err.message));
}
app.listen(port, () => console.log(`Recipe API running at http://localhost:${port}`));
