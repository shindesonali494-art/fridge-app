/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { motion, AnimatePresence } from "motion/react";
import { ChefHat, Sparkles, Utensils, Loader2, AlertCircle, RefreshCw, ArrowRight } from "lucide-react";

// Initialize Gemini API
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

interface Recipe {
  dishName: string;
  steps: string[];
}

export default function App() {
  const [ingredients, setIngredients] = useState(['', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recipe, setRecipe] = useState<Recipe | null>(null);

  const handleInputChange = (index: number, value: string) => {
    const newIngredients = [...ingredients];
    newIngredients[index] = value;
    setIngredients(newIngredients);
  };

  const generateRecipe = async () => {
    const filteredIngredients = ingredients.filter(i => i.trim() !== '');
    if (filteredIngredients.length === 0) {
      setError("Please enter at least one ingredient!");
      return;
    }

    setLoading(true);
    setError(null);
    setRecipe(null);

    try {
      const prompt = `Act as a Michelin chef. I have these ingredients: ${filteredIngredients.join(', ')}. 
      Create a fancy dish name and a simple but elegant 3-step recipe using these (and basic pantry staples like salt, oil, etc.).`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              dishName: { 
                type: Type.STRING,
                description: "A fancy, Michelin-style name for the dish"
              },
              steps: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Exactly 3 clear, professional cooking steps"
              }
            },
            required: ["dishName", "steps"]
          }
        }
      });

      const result = JSON.parse(response.text);
      setRecipe(result);
    } catch (err) {
      console.error("Gemini API Error:", err);
      setError("The kitchen is a bit busy! Please try again in a moment.");
    } finally {
      setLoading(false);
    }
  };

  const resetKitchen = () => {
    setIngredients(['', '', '']);
    setRecipe(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-purple-600 via-pink-500 to-orange-400 p-4 md:p-8 flex items-center justify-center font-sans">
      <div className="max-w-2xl w-full space-y-8">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center text-white space-y-2"
        >
          <div className="inline-block p-3 bg-white/20 backdrop-blur-md rounded-2xl mb-4">
            <ChefHat className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight">Fridge Hero</h1>
          <p className="text-white/80 text-lg">Michelin-star magic from your leftovers</p>
        </motion.div>

        {/* Input Card */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-6 md:p-8 shadow-2xl"
        >
          <div className="space-y-6">
            <div className="grid gap-4">
              {ingredients.map((ingredient, index) => (
                <div key={index} className="relative group">
                  <Utensils className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40 group-focus-within:text-white/70 transition-colors" />
                  <input
                    type="text"
                    placeholder={`Ingredient ${index + 1}...`}
                    value={ingredient}
                    onChange={(e) => handleInputChange(index, e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-white/30 focus:bg-white/10 transition-all text-lg"
                  />
                </div>
              ))}
            </div>

            <div className="flex gap-4">
              <button
                onClick={generateRecipe}
                disabled={loading}
                className="flex-1 bg-white text-purple-600 font-bold py-4 px-6 rounded-2xl hover:bg-purple-50 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Cooking...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    Cook Magic
                  </>
                )}
              </button>
              
              <button
                onClick={resetKitchen}
                className="p-4 bg-white/10 border border-white/20 rounded-2xl text-white hover:bg-white/20 transition-all"
                title="Reset Kitchen"
              >
                <RefreshCw className="w-6 h-6" />
              </button>
            </div>

            <AnimatePresence>
              {error && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex items-center gap-2 text-red-200 bg-red-500/20 p-4 rounded-xl border border-red-500/30"
                >
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  <p className="text-sm">{error}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Result Card */}
        <AnimatePresence>
          {recipe && (
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl p-8 shadow-2xl relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-8 opacity-5">
                <ChefHat className="w-32 h-32" />
              </div>
              
              <div className="relative space-y-6">
                <div className="space-y-2">
                  <span className="text-purple-600 font-bold text-sm uppercase tracking-widest">Chef's Recommendation</span>
                  <h2 className="text-3xl font-bold text-gray-900 leading-tight">{recipe.dishName}</h2>
                </div>

                <div className="h-px bg-gray-100 w-full" />

                <div className="space-y-6">
                  {recipe.steps.map((step, index) => (
                    <motion.div 
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex gap-4"
                    >
                      <div className="flex-none w-8 h-8 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center font-bold">
                        {index + 1}
                      </div>
                      <p className="text-gray-700 leading-relaxed pt-1">{step}</p>
                    </motion.div>
                  ))}
                </div>

                <div className="pt-4 flex justify-between items-center">
                  <div className="flex -space-x-2">
                    {[1, 2, 3].map(i => (
                      <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-gray-100 flex items-center justify-center overflow-hidden">
                        <img 
                          src={`https://picsum.photos/seed/chef${i}/100/100`} 
                          alt="Chef" 
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                    ))}
                    <div className="pl-4 text-xs text-gray-400 flex items-center">
                      Approved by the Hero Kitchen
                    </div>
                  </div>
                  <button 
                    onClick={() => window.print()}
                    className="text-purple-600 hover:text-purple-700 font-semibold text-sm flex items-center gap-1"
                  >
                    Print Recipe <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer */}
        <p className="text-center text-white/40 text-sm">
          Powered by Gemini AI • Michelin Star Inspiration
        </p>
      </div>
    </div>
  );
}
