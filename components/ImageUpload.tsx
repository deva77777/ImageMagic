import React, { useState } from 'react';

interface ImageUploadProps {
  onImageSelected: (base64: string, mimeType: string) => void;
  currentImagePreview: string | null;
  className?: string;
  label?: string;
}

const ImageUpload: React.FC<ImageUploadProps> = ({
  onImageSelected,
  currentImagePreview,
  className = '',
  label = 'Upload Image',
}) => {
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = event.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Please upload an image file (e.g., JPG, PNG, GIF).');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = (reader.result as string).split(',')[1];
        const mimeType = file.type;
        onImageSelected(base64String, mimeType);
      };
      reader.onerror = () => {
        setError('Failed to read the image file.');
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className={`flex flex-col items-center p-4 bg-white dark:bg-gray-800 rounded-lg shadow-md ${className} transition-colors duration-300`}>
      <label htmlFor="image-upload" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
        {label}
      </label>
      <input
        id="image-upload"
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />
      <label
        htmlFor="image-upload"
        className="cursor-pointer bg-blue-500 hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition duration-300 ease-in-out"
      >
        Choose File
      </label>
      {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
      {currentImagePreview && (
        <div className="mt-4 w-full h-48 sm:h-64 md:h-80 flex items-center justify-center overflow-hidden bg-gray-50 dark:bg-gray-700 rounded-lg">
          <img
            src={`data:image/png;base64,${currentImagePreview}`} // Assuming PNG, adjust if mimeType is available
            alt="Uploaded Preview"
            className="max-w-full max-h-full object-contain"
          />
        </div>
      )}
    </div>
  );
};

export default ImageUpload;