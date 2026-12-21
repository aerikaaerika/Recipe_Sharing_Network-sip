import mongoose from "mongoose";

const IngredientSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  quantity: { type: String, default: "" }
}, { _id: false });

const RecipeSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, default: "" },
  cuisine: { type: String, default: "Other" },
  cookTime: { type: Number, default: 20 },
  servings: { type: Number, default: 2 },
  difficulty: { type: String, default: "Easy" },
  image: { type: String, default: "" },
  tags: [{ type: String }],
  ingredients: [IngredientSchema],
  steps: [{ type: String }],
  createdAt: { type: Date, default: Date.now }
}, { timestamps: true });

export default mongoose.model("Recipe", RecipeSchema);
