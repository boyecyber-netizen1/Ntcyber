import { GoogleGenAI } from "@google/genai";

// Ensure we don't crash if process is undefined (browser environment)
const apiKey = (typeof process !== 'undefined' && process.env && process.env.API_KEY) || '';

export const generateTeacherInsights = async (analyticsData: any) => {
  if (!apiKey) {
    console.warn("No API_KEY provided for Gemini");
    return "AI Insights require an API Key (Simulated mode: Teachers need to improve Classroom Management based on data).";
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    
    // Prepare prompt based on analytics
    const prompt = `
      Act as an expert Educational Consultant for an Ethiopian Secondary School.
      Analyze the following teacher performance metrics (Score out of 5):
      ${JSON.stringify(analyticsData.averageByCriteria)}
      
      Provide 3 specific, actionable recommendations for the school administration to improve teaching quality.
      Focus on the lowest scores. Keep it concise (under 150 words).
      Format as a markdown list.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Unable to generate AI insights at this moment.";
  }
};