# Recipe_Sharing_Network-sip

Gather &amp; Graze is a full-stack Recipe Sharing Network where users can discover, create, share, search, and save recipes. It includes ingredient-based search, food categories, recipe images, favourites, meal planning, and grocery list management, built using React.js, Node.js, Express.js, and MongoDB.

A presentation-ready full-stack recipe sharing MVP built with React, Express and MongoDB.

## Features
- Browse, search and filter recipes
- Ingredient search ranked by match percentage
- Add recipes with ingredients, steps, cook time, cuisine, dietary tags and image URL
- Save/favourite recipes (browser local storage)
- Weekly meal planner (select a day and add recipes)
- Grocery list generated from planned recipes with matching ingredient names merged
- Responsive layout

## Requirements
- Node.js 18+
- MongoDB running locally OR a MongoDB Atlas connection string

## Run locally
1. Open this folder in VS Code.
2. In the terminal:
   ```bash
   npm install
   npm run install:all
   ```
3. Copy `server/.env.example` to `server/.env` and set `MONGODB_URI`.
   If you don't have MongoDB ready, leave the URI blank: the server uses a small in-memory demo dataset (data resets when server restarts).
4. Start both apps:
   ```bash
   npm run dev
   ```
5. Open http://localhost:5173

Backend API runs at http://localhost:5000/api.

## Demo walkthrough
1. Search "tomato" in the ingredient search field.
2. Open a recipe and save it.
3. Use "Share a recipe" to create a recipe.
4. Open Meal Planner, choose a day, and add a recipe.
5. Open Grocery List to see merged ingredients.

## Project structure
- `client/` React + Vite frontend
- `server/` Express REST API + Mongoose models

## Notes / future enhancements
This MVP intentionally keeps favourites and the meal plan in browser local storage so it can be demonstrated without account setup. Production extensions include authentication, Cloudinary media uploads/transcoding, Elasticsearch, step-synced video, USDA nutrition, Stripe subscriptions and creator tips.
