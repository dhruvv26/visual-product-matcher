// src/app/page.tsx
'use client'; 

import React, { useState, useMemo } from 'react';
// Assuming '@/components/ImageUpload' is the file input component we developed earlier
import ImageUpload from '@/components/ImageUpload'; 

interface Product {
  id: string;
  name: string;
  category: string;
  imageUrl: string;
  description: string;
  price: number;
  features: string[];
  similarity?: number; 
}

export default function Home() {
  const [selectedImage, setSelectedImage] = useState<File | string | null>(null);
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // REQUIRED FEATURE: State for similarity filter
  const [similarityThreshold, setSimilarityThreshold] = useState(0.85); 
  
  // SOLUTION FOR MIXED RESULTS: State for category filter
  const [topCategory, setTopCategory] = useState<string | null>(null);
  const [categoryFilterEnabled, setCategoryFilterEnabled] = useState(false);

  const handleImageSelected = (image: File | string | null) => {
    setSelectedImage(image);
    setSearchResults([]); 
    setError(null);
    setTopCategory(null); // Reset category filter on new image selection
    setCategoryFilterEnabled(false);
  };

  // Derived state to apply both similarity and optional category filtering
  const filteredResults = useMemo(() => {
    let results = searchResults.filter(
        // 1. Filter by Similarity Score (always applied)
        (p) => (p.similarity || 0) >= similarityThreshold
    );

    // 2. Filter by Category (only applied if checkbox is enabled and a top category exists)
    if (categoryFilterEnabled && topCategory) {
        results = results.filter(p => p.category.includes(topCategory));
    }

    return results;
  }, [searchResults, similarityThreshold, categoryFilterEnabled, topCategory]);


  const handleSearch = async () => {
    if (!selectedImage) {
      setError("Please upload an image or enter an image URL to search.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setSearchResults([]);
    setTopCategory(null); // Reset before search
    
    let imagePayload: string | null = null;
    
    try {
        if (selectedImage instanceof File) {
            // Convert File to Base64 
            const reader = new FileReader();
            
            await new Promise<void>((resolve, reject) => {
              reader.onload = () => {
                imagePayload = reader.result as string;
                resolve();
              };
              reader.onerror = reject;
              reader.readAsDataURL(selectedImage);
            });

        } else {
            imagePayload = selectedImage;
        }
        
        if (!imagePayload) {
            throw new Error("Could not process image data.");
        }

        // 2. API Call
        const response = await fetch('/api/search-similar', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ image: imagePayload }),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Search failed.");
        }
        
        // 3. Update Results
        setSearchResults(data.results);

        // 4. Set the Top Category for the Optional Filter
        if (data.results.length > 0) {
            // Extract the main category (e.g., "Apparel" from "Apparel: Topwear")
            const mainCategory = data.results[0].category.split(':')[0].trim();
            setTopCategory(mainCategory);
        }

    } catch (err: unknown) { // FIX: Changed 'any' to 'unknown'
        console.error("Search failed:", err);
        // Safely access the message property
        const errorMessage = (err instanceof Error) ? err.message : "An unknown error occurred.";
        setError(`Search failed: ${errorMessage}`);
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-100 flex flex-col items-center p-4 sm:p-8 md:p-12">
      <div className="w-full max-w-4xl flex flex-col items-center space-y-8">
        
        <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 mt-8 mb-4 text-center leading-tight">
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">Visual Product Matcher</span>
        </h1>
        <p className="text-lg text-gray-600 mb-8 text-center max-w-2xl">
          Upload an image or paste a URL to discover visually similar products from our catalog of 2,906 items.
        </p>

        {/* Image Upload Component */}
        <ImageUpload onImageSelected={handleImageSelected} isLoading={isLoading} />

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative w-full max-w-xl text-center" role="alert">
            <strong className="font-bold">Error: </strong>
            <span className="block sm:inline">{error}</span>
          </div>
        )}

        {/* Search Button */}
        <button
          onClick={handleSearch}
          className="relative inline-flex items-center justify-center p-0.5 mb-2 me-2 overflow-hidden text-sm font-medium text-gray-900 rounded-lg group bg-gradient-to-br from-purple-600 to-blue-500 group-hover:from-purple-600 group-hover:to-blue-500 hover:text-white dark:text-white focus:ring-4 focus:outline-none focus:ring-blue-300 dark:focus:ring-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition duration-300"
          disabled={!selectedImage || isLoading}
        >
          <span className="relative px-5 py-2.5 transition-all ease-in duration-75 bg-white dark:bg-gray-900 rounded-md group-hover:bg-opacity-0">
            {isLoading ? (
              <span className="flex items-center">
                 <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-purple-600 group-hover:text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Searching...
              </span>
            ) : (
              'Find Similar Products'
            )}
          </span>
        </button>

        {/* Results Section */}
        {searchResults.length > 0 && (
          <div className="w-full max-w-4xl mt-10">
            <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">Similar Products Found: {filteredResults.length} / {searchResults.length}</h2>
            
            {/* Filter Component (REQUIRED FEATURE: Similarity Filter) */}
            <div className="bg-white p-6 rounded-lg shadow-md mb-4 border border-indigo-100">
                <label htmlFor="similarity-filter" className="block text-lg font-medium text-gray-700 mb-3">
                    Filter by Minimum Similarity Score: <span className="font-semibold text-indigo-600">{(similarityThreshold * 100).toFixed(0)}%</span>
                </label>
                <input
                    id="similarity-filter"
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={similarityThreshold}
                    onChange={(e) => setSimilarityThreshold(parseFloat(e.target.value))}
                    className="w-full h-2 bg-indigo-100 rounded-lg appearance-none cursor-pointer range-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
            </div>

            {/* SOLUTION FOR MIXED RESULTS: Category Filter */}
            {topCategory && (
                <div className="bg-white p-6 rounded-lg shadow-md mb-8 border border-indigo-100 flex items-center justify-between">
                    <label className="flex items-center space-x-3 cursor-pointer">
                        <input 
                            type="checkbox" 
                            checked={categoryFilterEnabled}
                            onChange={(e) => setCategoryFilterEnabled(e.target.checked)}
                            className="h-5 w-5 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                        />
                        <span className="text-lg font-medium text-gray-700">
                            Enable filter for main category: <strong className="text-indigo-700">{topCategory}</strong>
                        </span>
                    </label>
                </div>
            )}
            
            {/* Product Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredResults.length > 0 ? (
                filteredResults.map((product) => (
                  <div key={product.id} className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-200 hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02]">
                    <img 
                      src={product.imageUrl} 
                      alt={product.name} 
                      className="w-full h-48 object-cover object-center bg-gray-50" 
                      onError={(e) => { e.currentTarget.src = '/images/placeholder.jpg'; }}
                    />
                    <div className="p-4">
                      <h3 className="font-semibold text-lg text-gray-900 truncate" title={product.name}>{product.name}</h3>
                      <p className="text-sm text-indigo-600 font-medium mt-1">{product.category}</p>
                      {/* CURRENCY FIX: Changed $ to ₹ */}
                      <p className="text-md font-bold text-gray-800 mt-2">₹{product.price.toFixed(2)}</p>
                      {product.similarity !== undefined && (
                        <p className="text-sm font-bold mt-1" style={{ color: product.similarity >= 0.9 ? '#10B981' : (product.similarity >= 0.8 ? '#F59E0B' : '#EF4444') }}>
                            Similarity: {(product.similarity * 100).toFixed(2)}%
                        </p>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="col-span-full text-center py-10 bg-white rounded-lg shadow-inner">
                    <p className="text-xl text-gray-600 font-medium">No results match the current filter settings.</p>
                    <p className="text-md text-gray-500 mt-2">Try lowering the similarity score or disabling the category filter.</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}