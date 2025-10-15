// src/app/page.tsx
'use client'; // The main page will also use client-side features

import React, { useState } from 'react';
import ImageUpload from '@/components/ImageUpload';

interface Product {
  id: string;
  name: string;
  category: string;
  imageUrl: string;
  description: string;
  price: number;
  features: string[];
  embedding: number[];
  similarity?: number; // Added for search results
}

export default function Home() {
  const [selectedImage, setSelectedImage] = useState<File | string | null>(null);
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleImageSelected = (image: File | string | null) => {
    setSelectedImage(image);
    setSearchResults([]); // Clear previous results when new image is selected
    setError(null);
  };

  const handleSearch = async () => {
    if (!selectedImage) {
      setError("Please upload an image or enter an image URL to search.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setSearchResults([]);

    try {
      // TODO: This is where we'll make our API call to process the image and find similar products
      // For now, let's simulate a delay and some dummy results
      await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate API call
      
      const dummyResults: Product[] = [
        // These are just placeholders, actual results will come from similarity logic
        { id: "prod001", name: "Stylish Running Shoe", category: "Footwear", imageUrl: "/images/products/shoe1.jpg", description: "", price: 120, features: [], embedding: [], similarity: 0.95 },
        { id: "prod002", name: "Elegant Casual Watch", category: "Accessories", imageUrl: "/images/products/watch1.jpg", description: "", price: 85, features: [], embedding: [], similarity: 0.88 },
        { id: "prod003", name: "Modern Backpack", category: "Bags", imageUrl: "/images/products/backpack1.jpg", description: "", price: 70, features: [], embedding: [], similarity: 0.82 },
      ];
      setSearchResults(dummyResults);

    } catch (err) {
      console.error("Search failed:", err);
      setError("Failed to search for similar products. Please try again.");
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
          Upload an image or paste a URL to discover visually similar products from our catalog.
        </p>

        <ImageUpload onImageSelected={handleImageSelected} isLoading={isLoading} />

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative w-full max-w-xl text-center" role="alert">
            <strong className="font-bold">Error: </strong>
            <span className="block sm:inline">{error}</span>
          </div>
        )}

        <button
          onClick={handleSearch}
          className="relative inline-flex items-center justify-center p-0.5 mb-2 me-2 overflow-hidden text-sm font-medium text-gray-900 rounded-lg group bg-gradient-to-br from-purple-600 to-blue-500 group-hover:from-purple-600 group-hover:to-blue-500 hover:text-white dark:text-white focus:ring-4 focus:outline-none focus:ring-blue-300 dark:focus:ring-blue-800 disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={!selectedImage || isLoading}
        >
          <span className="relative px-5 py-2.5 transition-all ease-in duration-75 bg-white dark:bg-gray-900 rounded-md group-hover:bg-opacity-0">
            {isLoading ? (
              <span className="flex items-center">
                 <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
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

        {searchResults.length > 0 && (
          <div className="w-full max-w-4xl mt-10">
            <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">Similar Products</h2>
            {/* Search Results will go here */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {searchResults.map((product) => (
                <div key={product.id} className="bg-white rounded-lg shadow-lg overflow-hidden border border-gray-200 hover:shadow-xl transition-shadow duration-300">
                  <img src={product.imageUrl} alt={product.name} className="w-full h-48 object-cover object-center" />
                  <div className="p-4">
                    <h3 className="font-semibold text-lg text-gray-900">{product.name}</h3>
                    <p className="text-sm text-gray-600">{product.category}</p>
                    <p className="text-md font-bold text-indigo-600 mt-2">${product.price.toFixed(2)}</p>
                    {product.similarity !== undefined && (
                      <p className="text-sm text-gray-500 mt-1">Similarity: {(product.similarity * 100).toFixed(2)}%</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}