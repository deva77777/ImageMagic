import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

interface EditImageOptions {
  imageBase64: string;
  mimeType: string;
  prompt: string;
}

export const geminiService = {
  /**
   * Edits an image using a text prompt via the Gemini 2.5 Flash Image model.
   * @param options - An object containing the base64 encoded image, its MIME type, and the editing prompt.
   * @returns A promise that resolves to the base64 encoded string of the edited image.
   * @throws Error if the API call fails or no image is returned.
   */
  editImage: async ({ imageBase64, mimeType, prompt }: EditImageOptions): Promise<string> => {
    // CRITICAL: Initialize GoogleGenAI right before making an API call to ensure it always uses the most up-to-date API key.
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    try {
      const response: GenerateContentResponse = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [
            {
              inlineData: {
                data: imageBase64,
                mimeType: mimeType,
              },
            },
            {
              text: prompt,
            },
          ],
        },
      });

      // Find the image part in the response
      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          return part.inlineData.data;
        }
      }

      throw new Error("No image data found in the Gemini API response.");

    } catch (error: any) {
      console.error("Error editing image with Gemini API:", error);
      throw new Error(`Failed to edit image: ${error.message || "Unknown error"}`);
    }
  },
};