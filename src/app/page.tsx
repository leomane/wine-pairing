"use client";

import { useState, useCallback } from "react";
import Image from "next/image";

interface WinePairing {
  foodAnalysis: {
    identifiedDish: string;
    ingredients: string[];
    cuisineType: string;
    flavorProfile: string[];
    assumptions: string[];
  };
  wineRecommendation: {
    wine: string;
    style: string;
    region?: string;
    priceRange?: string;
  };
  pairingExplanation: string;
}

export default function Home() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<WinePairing | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleImageSelect = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) {
      setError("Please select an image file");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      setSelectedImage(e.target?.result as string);
      setImageFile(file);
      setResult(null);
      setError(null);
    };
    reader.readAsDataURL(file);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleImageSelect(file);
    },
    [handleImageSelect]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleImageSelect(file);
    },
    [handleImageSelect]
  );

  const analyzeFoodAndPairWine = async () => {
    if (!imageFile) return;

    setIsLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("image", imageFile);

      const response = await fetch("/api/analyze", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to analyze image");
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setSelectedImage(null);
    setImageFile(null);
    setResult(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-rose-50 dark:from-zinc-900 dark:to-zinc-800">
      <main className="container mx-auto px-4 py-12 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-zinc-800 dark:text-white mb-3">
            Wine Pairing AI
          </h1>
          <p className="text-lg text-zinc-600 dark:text-zinc-300">
            Upload a photo of your food and get the perfect wine recommendation
          </p>
        </div>

        {/* Upload Area */}
        {!selectedImage && (
          <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            className={`border-2 border-dashed rounded-2xl p-12 text-center transition-all cursor-pointer
              ${
                isDragging
                  ? "border-purple-500 bg-purple-50 dark:bg-purple-900/20"
                  : "border-zinc-300 dark:border-zinc-600 hover:border-purple-400 hover:bg-purple-50/50 dark:hover:bg-purple-900/10"
              }`}
          >
            <input
              type="file"
              accept="image/*"
              onChange={handleFileInput}
              className="hidden"
              id="file-input"
            />
            <label htmlFor="file-input" className="cursor-pointer">
              <div className="flex flex-col items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-purple-100 dark:bg-purple-900/50 flex items-center justify-center">
                  <svg
                    className="w-8 h-8 text-purple-600 dark:text-purple-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                </div>
                <div>
                  <p className="text-lg font-medium text-zinc-700 dark:text-zinc-200">
                    Drop your food photo here
                  </p>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                    or click to browse
                  </p>
                </div>
              </div>
            </label>
          </div>
        )}

        {/* Image Preview and Analysis */}
        {selectedImage && (
          <div className="space-y-6">
            {/* Image Preview */}
            <div className="bg-white dark:bg-zinc-800 rounded-2xl shadow-lg overflow-hidden">
              <div className="relative aspect-video w-full">
                <Image
                  src={selectedImage}
                  alt="Selected food"
                  fill
                  className="object-contain"
                />
              </div>
              <div className="p-4 flex gap-3">
                <button
                  onClick={analyzeFoodAndPairWine}
                  disabled={isLoading}
                  className="flex-1 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white font-medium py-3 px-6 rounded-xl transition-colors"
                >
                  {isLoading ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg
                        className="animate-spin h-5 w-5"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                          fill="none"
                        />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        />
                      </svg>
                      Analyzing...
                    </span>
                  ) : (
                    "Find Wine Pairing"
                  )}
                </button>
                <button
                  onClick={resetForm}
                  className="px-6 py-3 border border-zinc-300 dark:border-zinc-600 text-zinc-700 dark:text-zinc-300 font-medium rounded-xl hover:bg-zinc-50 dark:hover:bg-zinc-700 transition-colors"
                >
                  Change Photo
                </button>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4 text-red-700 dark:text-red-300">
                {error}
              </div>
            )}

            {/* Results */}
            {result && (
              <div className="space-y-6">
                {/* Food Analysis */}
                <div className="bg-white dark:bg-zinc-800 rounded-2xl shadow-lg p-6">
                  <h2 className="text-xl font-semibold text-zinc-800 dark:text-white mb-4 flex items-center gap-2">
                    <span className="text-2xl">🍽️</span> What I See
                  </h2>
                  <div className="space-y-4">
                    <div>
                      <h3 className="font-medium text-zinc-700 dark:text-zinc-300">
                        Identified Dish
                      </h3>
                      <p className="text-zinc-600 dark:text-zinc-400">
                        {result.foodAnalysis.identifiedDish}
                      </p>
                    </div>
                    <div>
                      <h3 className="font-medium text-zinc-700 dark:text-zinc-300">
                        Cuisine Type
                      </h3>
                      <p className="text-zinc-600 dark:text-zinc-400">
                        {result.foodAnalysis.cuisineType}
                      </p>
                    </div>
                    <div>
                      <h3 className="font-medium text-zinc-700 dark:text-zinc-300">
                        Key Ingredients
                      </h3>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {result.foodAnalysis.ingredients.map(
                          (ingredient, i) => (
                            <span
                              key={i}
                              className="px-3 py-1 bg-zinc-100 dark:bg-zinc-700 rounded-full text-sm text-zinc-700 dark:text-zinc-300"
                            >
                              {ingredient}
                            </span>
                          )
                        )}
                      </div>
                    </div>
                    <div>
                      <h3 className="font-medium text-zinc-700 dark:text-zinc-300">
                        Flavor Profile
                      </h3>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {result.foodAnalysis.flavorProfile.map((flavor, i) => (
                          <span
                            key={i}
                            className="px-3 py-1 bg-purple-100 dark:bg-purple-900/30 rounded-full text-sm text-purple-700 dark:text-purple-300"
                          >
                            {flavor}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h3 className="font-medium text-zinc-700 dark:text-zinc-300">
                        Assumptions Made
                      </h3>
                      <ul className="list-disc list-inside text-zinc-600 dark:text-zinc-400 mt-1 space-y-1">
                        {result.foodAnalysis.assumptions.map(
                          (assumption, i) => (
                            <li key={i}>{assumption}</li>
                          )
                        )}
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Wine Recommendation */}
                <div className="bg-gradient-to-br from-purple-600 to-rose-600 rounded-2xl shadow-lg p-6 text-white">
                  <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                    <span className="text-2xl">🍷</span> Recommended Wine
                  </h2>
                  <div className="space-y-3">
                    <p className="text-2xl font-bold">
                      {result.wineRecommendation.wine}
                    </p>
                    <p className="text-purple-100">
                      {result.wineRecommendation.style}
                    </p>
                    {result.wineRecommendation.region && (
                      <p className="text-purple-200 text-sm">
                        Region: {result.wineRecommendation.region}
                      </p>
                    )}
                    {result.wineRecommendation.priceRange && (
                      <p className="text-purple-200 text-sm">
                        Price Range: {result.wineRecommendation.priceRange}
                      </p>
                    )}
                  </div>
                </div>

                {/* Pairing Explanation */}
                <div className="bg-white dark:bg-zinc-800 rounded-2xl shadow-lg p-6">
                  <h2 className="text-xl font-semibold text-zinc-800 dark:text-white mb-4 flex items-center gap-2">
                    <span className="text-2xl">✨</span> Why This Pairing Works
                  </h2>
                  <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {result.pairingExplanation}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
