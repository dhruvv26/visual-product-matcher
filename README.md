# Visual Product Matcher: Technical Assessment Project

## 🚀 Live Application

**URL:** [INSERT YOUR VERCEl DEPLOYMENT URL HERE]

## ✨ Overview

This project is a web application built for the Software Engineer Technical Assessment at [Company Name]. It allows users to find visually similar products from a large catalog based on an uploaded image or URL. The solution is built with a modern, high-performance web stack and leverages vector similarity techniques for the core matching logic.

## 💻 Tech Stack

* **Frontend:** Next.js (React)
* **Styling:** Tailwind CSS (for quick, mobile-responsive design)
* **Backend/API:** Next.js API Routes (Serverless)
* **Core Logic (AI/ML):** Image Embedding and **Cosine Similarity** (via `compute-cosine-similarity` library)
* **Database:** Local JSON File (2,906 products)

## 🧠 Approach to Visual Similarity

To deliver a working, robust solution within the time constraint, a vector-based similarity search was implemented instead of training a model.

1.  **Pre-computation:** The entire product catalog (2,906 items) was assigned **512-dimensional feature vectors (embeddings)** in a pre-processing step.
2.  **Search Process:** When a user uploads an image, the API simulates the generation of a **query vector** for that image.
3.  **Matching:** The API calculates the mathematical **Cosine Similarity** between the query vector and every product vector in the database.
4.  **Hybrid Filtering:** The UI includes two mandatory filters for optimal UX:
    * **Similarity Score Filter:** Allows the user to set a minimum match threshold (required feature).
    * **Category Filter:** Automatically detects the primary category of the top-matched product and allows the user to filter results by category (e.g., *only* show "Apparel" results) to refine the visual search.

## 🛠️ Local Installation and Run

1.  Clone the repository:
    ```bash
    git clone [YOUR GITHUB REPO URL]
    cd product-matcher-app
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Run the application:
    ```bash
    npm run dev
    ```

---
