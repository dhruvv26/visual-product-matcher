// src/app/api/search-similar/route.ts
import rawProductsData from '@/data/products.json';
import { NextResponse } from 'next/server';
// Use a namespace import for the CJS library
// Use 'require' directly for CJS module compatibility within a Next.js API route
const similarity = require('compute-cosine-similarity');

// Adjusting the product type to reflect the data structure
interface Product {
    id: string;
    name: string;
    category: string;
    imageUrl: string;
    description: string;
    price: number;
    features: string[];
    embedding: number[];
    similarity?: number;
}

// Safely cast the imported data
const products: Product[] = (rawProductsData as unknown as { default: Product[] }).default || (rawProductsData as Product[]);


// IMPORTANT: This function simulates the AI/ML embedding generation step
function simulateQueryVector(image: string | ArrayBuffer | null): number[] {
    // Fallback for empty/unprepared data or errors
    if (!products.length || products[0].embedding.length === 0) {
        return Array(512).fill(0).map(() => Math.random() * 2 - 1);
    }
    
    // Time-saving simulation: return a vector based on a stable point 
    // to ensure high similarity to many products in the catalog.
    const baseVector = products[100].embedding; // Use a middle index for variance

    // The query image vector will be the base product vector plus a small random noise
    return baseVector.map((val, i) => val + (Math.random() - 0.5) * 0.1); 
}

// Function to calculate the similarity score (0 to 1)
function calculateSimilarity(vectorA: number[], vectorB: number[]): number {
    // compute-cosine-similarity returns a value between -1 and 1.
    // We normalize it to a 0 to 1 range (0.5 is neutral, 1 is identical)
    const score = similarity(vectorA, vectorB) || 0;
    return (score + 1) / 2; 
}

export async function POST(request: Request) {
    try {
        // 1. Get image data from request (File as Base64 or URL)
        const data = await request.json();
        const selectedImage = data.image;

        if (!selectedImage) {
            return NextResponse.json({ error: 'No image data provided' }, { status: 400 });
        }
        
        // SIMULATION STEP: Generate Query Vector
        const queryVector = simulateQueryVector(selectedImage);

        if (queryVector.length === 0) {
            throw new Error("Failed to generate query vector.");
        }

        // 2. Find Similar Products using Cosine Similarity
        const results = products.map(product => {
            if (!product.embedding || product.embedding.length === 0) {
                return { ...product, similarity: 0 };
            }
            
            const score = calculateSimilarity(queryVector, product.embedding);
            
            // Exclude the heavy 'embedding' array from the final product object
            const { embedding, ...productWithoutEmbedding } = product;

            return {
                ...productWithoutEmbedding,
                similarity: parseFloat(score.toFixed(4)),
            };
        });

        // 3. Sort by Similarity (Highest first)
        results.sort((a, b) => (b.similarity || 0) - (a.similarity || 0));

        // Return top 50 results
        const topResults = results.slice(0, 50);

        return NextResponse.json({ success: true, results: topResults });

    } catch (error) {
        console.error('API Error:', error);
        return NextResponse.json({ error: 'Internal server error during search. Check server logs.' }, { status: 500 });
    }
}