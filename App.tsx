import React, { useState, useCallback, useEffect } from 'react';
import ImageUpload from './components/ImageUpload';
import GeneratedImageViewer from './components/GeneratedImageViewer';
import DarkModeToggle from './components/DarkModeToggle';
import { geminiService } from './services/geminiService';

// The global declaration for window.aistudio should be in a separate .d.ts file.
// If you encounter an error "All declarations of 'aistudio' must have identical modifiers"
// or "Subsequent property declarations must have the same type", it means
// `window.aistudio` is already declared elsewhere.
// Creating a `global.d.ts` file with the following content is the recommended approach:
//
// // src/global.d.ts
// interface AIStudio {
//   hasSelectedApiKey: () => Promise<boolean>;
//   openSelectKey: () => Promise<void>;
// }
//
// declare global {
//   interface Window {
//     aistudio: AIStudio;
//   }
// }
//
// After creating `src/global.d.ts`, you can simply remove this `declare global` block.

const MAX_PROMPT_LENGTH = 1000; // Define maximum character limit for the prompt

const App: React.FC = () => {
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [uploadedImageMimeType, setUploadedImageMimeType] = useState<string | null>(null);
  const [editingPrompt, setEditingPrompt] = useState<string>('');
  const [editedImage, setEditedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    // Initialize theme from localStorage or default to 'light'
    const savedTheme = localStorage.getItem('theme');
    return savedTheme === 'dark' ? 'dark' : 'light';
  });

  // Example prompts for users to quickly try out
  const examplePrompts: string[] = [
    'Add a vintage sepia filter',
    'Change the sky to a beautiful sunset',
    'Make the image black and white',
    'Add a friendly dog sitting next to the subject',
    'Remove any distracting objects in the background',
    'Enhance the colors to make them more vibrant',
    'Give the person a stylish hat',
    'Blur the background to create a bokeh effect',
    'Add some dramatic clouds',
    'Make it look like a painting by Van Gogh',
  ];

  // Effect to apply/remove 'dark' class on the html element
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prevTheme) => (prevTheme === 'light' ? 'dark' : 'light'));
  }, []);

  const handleImageSelected = useCallback((base64: string, mimeType: string) => {
    setUploadedImage(base64);
    setUploadedImageMimeType(mimeType);
    setEditedImage(null); // Clear previous edited image when a new one is uploaded
    setError(null);
  }, []);

  const handleEditImage = useCallback(async () => {
    if (!uploadedImage || !uploadedImageMimeType || !editingPrompt.trim()) {
      setError('Please upload an image and provide an editing prompt.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setEditedImage(null); // Clear previous edited image during new generation

    try {
      const responseImage = await geminiService.editImage({
        imageBase64: uploadedImage,
        mimeType: uploadedImageMimeType,
        prompt: editingPrompt,
      });
      setEditedImage(responseImage);
    } catch (err: any) {
      console.error('Error during image editing:', err);
      setError(err.message || 'An unexpected error occurred during image editing.');
    } finally {
      setIsLoading(false);
    }
  }, [uploadedImage, uploadedImageMimeType, editingPrompt]);

  const handleDownloadImage = useCallback(() => {
    if (editedImage && uploadedImageMimeType) {
      const link = document.createElement('a');
      link.href = `data:${uploadedImageMimeType};base64,${editedImage}`;
      link.download = 'edited_image.png'; // You might want to infer a better extension
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }, [editedImage, uploadedImageMimeType]);

  const isProcessButtonDisabled = isLoading || !uploadedImage || !editingPrompt.trim();

  // Determine character counter color
  const charCountColorClass =
    editingPrompt.length >= MAX_PROMPT_LENGTH
      ? 'text-red-500'
      : editingPrompt.length >= MAX_PROMPT_LENGTH * 0.9
      ? 'text-orange-500'
      : 'text-gray-500 dark:text-gray-400';

  return (
    <div className="relative flex flex-col lg:flex-row w-full max-w-6xl mx-auto bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 space-y-6 lg:space-y-0 lg:space-x-8 transition-colors duration-300">
      <div className="absolute top-4 right-4 z-10">
        <DarkModeToggle currentTheme={theme} toggleTheme={toggleTheme} />
      </div>

      {/* Left Panel: Image Upload & Prompt Input */}
      <div className="flex-1 space-y-6">
        <h1 className="text-3xl font-extrabold text-gray-800 dark:text-gray-100 text-center lg:text-left">
          Nano Banana Image Editor
        </h1>
        <p className="text-gray-600 dark:text-gray-300 text-center lg:text-left text-sm sm:text-base">
          Upload an image and use text prompts to edit it with Gemini 2.5 Flash Image.
          Try "Add a retro filter" or "Remove the person in the background".
        </p>

        <ImageUpload
          onImageSelected={handleImageSelected}
          currentImagePreview={uploadedImage}
          label="1. Upload your image"
          className="bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600"
        />

        <div className="flex flex-col space-y-4 p-4 bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-600">
          <label htmlFor="editing-prompt" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            2. Enter your editing prompt
          </label>
          {/* Fix: Removed the 'list' attribute from the textarea. It's not a valid HTML attribute for textareas. */}
          <textarea
            id="editing-prompt"
            value={editingPrompt}
            onChange={(e) => setEditingPrompt(e.target.value)}
            rows={4}
            className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-blue-500 focus:border-blue-500 transition duration-150 ease-in-out resize-none text-sm
            bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-400"
            placeholder="e.g., Add a vintage sepia filter, Change the sky to a sunset, Remove the distracting objects."
            disabled={isLoading}
            maxLength={MAX_PROMPT_LENGTH}
            aria-label="Enter your editing prompt"
            aria-describedby="prompt-char-counter"
          ></textarea>

          {/* Datalist for auto-suggestions - kept as is, but no longer directly linked to textarea */}
          {examplePrompts.length > 0 && (
            <datalist id="prompt-suggestions">
              {examplePrompts.map((prompt, index) => (
                <option key={index} value={prompt} />
              ))}
            </datalist>
          )}

          {/* Character counter */}
          <div
            id="prompt-char-counter"
            className={`text-xs mt-1 text-right ${charCountColorClass}`}
            aria-live="polite"
          >
            {editingPrompt.length} / {MAX_PROMPT_LENGTH} characters
          </div>


          <div className="mt-4">
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Or try these examples:</p>
            <div className="flex flex-wrap gap-2">
              {examplePrompts.map((prompt, index) => (
                <button
                  key={index}
                  onClick={() => setEditingPrompt(prompt)}
                  className="px-3 py-1 text-xs rounded-full bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200
                             hover:bg-gray-300 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500
                             transition-colors duration-200"
                  disabled={isLoading}
                  aria-label={`Select example prompt: ${prompt}`}
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleEditImage}
            className="w-full bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-700 dark:hover:bg-indigo-800 text-white font-bold py-3 px-4 rounded-lg shadow-md transition duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={isProcessButtonDisabled}
            aria-label="Edit image with the provided prompt"
          >
            {isLoading ? 'Editing...' : 'Edit Image'}
          </button>
        </div>

        {error && (
          <div className="p-3 bg-red-100 border border-red-400 text-red-700 rounded-md text-sm dark:bg-red-900 dark:border-red-600 dark:text-red-300" role="alert">
            {error}
          </div>
        )}
      </div>

      {/* Right Panel: Edited Image Display */}
      <div className="flex-1 min-h-[400px] lg:min-h-0 lg:flex lg:flex-col lg:justify-center">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-4 text-center lg:text-left">
          3. Edited Image
        </h2>
        <GeneratedImageViewer
          imageUrl={editedImage}
          altText="Edited Image"
          isLoading={isLoading}
          className="shadow-md bg-gray-100 dark:bg-gray-700"
        />
        {editedImage && !isLoading && (
          <button
            onClick={handleDownloadImage}
            className="mt-4 w-full bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-800 text-white font-bold py-3 px-4 rounded-lg shadow-md transition duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
            aria-label="Download Image"
          >
            Download Image
          </button>
        )}
      </div>
    </div>
  );
};

export default App;