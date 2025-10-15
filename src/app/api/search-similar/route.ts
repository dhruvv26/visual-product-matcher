// src/app/api/search-similar/route.ts

// 1. FIX: Use standard import for the CJS library (Vercel/Next.js often handles this internally)
import rawProductsData from '@/data/products.json';
import { NextResponse } from 'next/server';
// Try direct import again, this time without requiring, allowing the build system to manage it.
import similarity from 'compute-cosine-similarity'; 

// Adjusting the product type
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
function simulateQueryVector(_image: string | ArrayBuffer | null): number[] { // FIX: Renamed 'image' to '_image'
    if (!products.length || products[0].embedding.length === 0) {
        return Array(512).fill(0).map(() => Math.random() * 2 - 1);
    }
    
    const baseVector = products[Math.min(100, products.length - 1)].embedding; 

    // FIX: Renamed 'i' to '_i' to silence the unused variable warning
    return baseVector.map((val, _i) => val + (Math.random() - 0.5) * 0.1); 
}

// Function to calculate the similarity score (0 to 1)
function calculateSimilarity(vectorA: number[], vectorB: number[]): number {
    // FIX: Accessing the imported function directly, assuming standard import works on Vercel
    const score = (similarity as (a: number[], b: number[]) => number)(vectorA, vectorB) || 0;
    return (score + 1) / 2; 
}

export async function POST(request: Request) {
    try {
        const data = await request.json();
        const selectedImage = data.image;

        if (!selectedImage) {
            return NextResponse.json({ error: 'No image data provided' }, { status: 400 });
        }
        
        const queryVector = simulateQueryVector(selectedImage);

        if (queryVector.length === 0) {
            throw new Error("Failed to generate query vector.");
        }

        const results = products.map(product => {
            if (!product.embedding || product.embedding.length === 0) {
                return { ...product, similarity: 0 };
            }
            
            const score = calculateSimilarity(queryVector, product.embedding);
            
            // FIX: Renamed 'embedding' to '_embedding'
            const { embedding: _embedding, ...productWithoutEmbedding } = product;

            return {
                ...productWithoutEmbedding,
                similarity: parseFloat(score.toFixed(4)),
            };
        });

        results.sort((a, b) => (b.similarity || 0) - (a.similarity || 0));
        const topResults = results.slice(0, 50);

        return NextResponse.json({ success: true, results: topResults });

    } catch (error) {
        console.error('API Error:', error);
        return NextResponse.json({ error: 'Internal server error during search. Check server logs.' }, { status: 500 });
    }
}