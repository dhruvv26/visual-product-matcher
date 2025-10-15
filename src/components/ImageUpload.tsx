'use client'; // This component will use client-side features like state and event handlers

import React, { useState, useRef } from 'react';

interface ImageUploadProps {
  onImageSelected: (image: File | string | null) => void;
  isLoading: boolean;
}

const ImageUpload: React.FC<ImageUploadProps> = ({ onImageSelected, isLoading }) => {
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      onImageSelected(file);
      setImageUrlInput(''); // Clear URL input if file is selected
    } else {
      setPreviewUrl(null);
      onImageSelected(null);
    }
  };

  const handleUrlSubmit = () => {
    if (imageUrlInput.trim()) {
      setPreviewUrl(imageUrlInput.trim());
      onImageSelected(imageUrlInput.trim());
      if (fileInputRef.current) {
        fileInputRef.current.value = ''; // Clear file input if URL is used
      }
    } else {
      setPreviewUrl(null);
      onImageSelected(null);
    }
  };

  const handleClear = () => {
    setPreviewUrl(null);
    setImageUrlInput('');
    onImageSelected(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="w-full max-w-xl bg-white p-6 rounded-lg shadow-xl border border-gray-100 relative">
      <h2 className="text-2xl font-semibold text-gray-800 mb-6 text-center">Find Visually Similar Products</h2>

      <div className="mb-6 flex flex-col sm:flex-row items-center gap-4">
        <div className="flex-1 w-full">
          <label htmlFor="file-upload" className="block text-sm font-medium text-gray-700 mb-2">Upload Image File</label>
          <input
            id="file-upload"
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            ref={fileInputRef}
            className="block w-full text-sm text-gray-900 border border-gray-300 rounded-lg cursor-pointer bg-gray-50 focus:outline-none file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
            disabled={isLoading}
          />
        </div>
        <span className="text-gray-500 text-center sm:text-lg">OR</span>
        <div className="flex-1 w-full">
          <label htmlFor="image-url" className="block text-sm font-medium text-gray-700 mb-2">Enter Image URL</label>
          <div className="flex">
            <input
              id="image-url"
              type="text"
              value={imageUrlInput}
              onChange={(e) => setImageUrlInput(e.target.value)}
              placeholder="e.g., https://example.com/product.jpg"
              className="flex-1 border border-gray-300 rounded-l-lg p-2 focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm"
              disabled={isLoading}
            />
            <button
              onClick={handleUrlSubmit}
              className="px-4 py-2 bg-indigo-600 text-white font-medium rounded-r-lg hover:bg-indigo-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
              disabled={isLoading || !imageUrlInput.trim()}
            >
              Load
            </button>
          </div>
        </div>
      </div>

      {previewUrl && (
        <div className="mt-8 mb-6 p-4 border border-indigo-200 bg-indigo-50 rounded-lg flex flex-col items-center">
          <h3 className="text-lg font-medium text-indigo-800 mb-4">Your Selected Image:</h3>
          <div className="w-48 h-48 rounded-lg overflow-hidden border border-indigo-300 shadow-md">
            <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
          </div>
          <button
            onClick={handleClear}
            className="mt-4 px-4 py-2 text-sm text-indigo-700 bg-indigo-100 rounded-md hover:bg-indigo-200 transition-colors duration-200"
            disabled={isLoading}
          >
            Clear Image
          </button>
        </div>
      )}

      {isLoading && (
        <div className="absolute inset-0 bg-white bg-opacity-80 flex items-center justify-center rounded-lg z-10">
          <div className="flex flex-col items-center">
            <svg className="animate-spin h-8 w-8 text-indigo-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <p className="mt-3 text-indigo-700 font-medium">Processing image...</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageUpload;