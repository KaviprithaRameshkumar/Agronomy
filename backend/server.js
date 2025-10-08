import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Load environment variables from .env file
dotenv.config();

// --- CONFIGURATIONS ---
const app = express();
const PORT = process.env.PORT || 5000;
const API_KEY = process.env.GOOGLE_API_KEY;

if (!API_KEY) {
  console.error("Error: GOOGLE_API_KEY is not defined in the .env file.");
  process.exit(1);
}

// --- INITIALIZE GEMINI AI ---
const genAI = new GoogleGenerativeAI(API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-pro" });

// --- MIDDLEWARE ---
app.use(cors());
app.use(express.json()); // To parse JSON request bodies

// --- HELPER FUNCTION FOR AI CALL ---
async function callGemini(prompt) {
  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    // Clean the response to ensure it's valid JSON
    const cleanedText = text.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(cleanedText);
  } catch (error) {
    console.error("Error calling Gemini AI:", error);
    // It's better to throw the error to be caught by the route handler
    throw new Error("Failed to get a valid response from the AI model.");
  }
}

// --- API ROUTES ---

/**
 * Route to welcome users to the API.
 */
app.get('/', (req, res) => {
  res.status(200).json({ message: 'Welcome to the Agri-AI Backend API!' });
});


/**
 * Route to get crop recommendations.
 * Expects a POST request with a JSON body containing:
 * { soiltype, location, water, investment, area }
 */
app.post('/recommend-crops', async (req, res) => {
  const { soiltype, location, water, investment, area } = req.body;

  if (!soiltype || !location || !water || !investment || !area) {
    return res.status(400).json({ error: 'Missing one or more required fields.' });
  }

  const prompt = `
    You are an expert agricultural advisor for Indian farming conditions.
    Based on the following farm details, recommend the top 3 most suitable crops.
    
    Farm Details:
    - Soil Type: ${soiltype}
    - Location: ${location}
    - Water Availability: ${water}
    - Maximum Investment Capacity: ${investment} INR
    - Farm Area: ${area} acres

    Provide a detailed analysis for each recommended crop including estimated profit per acre, a brief reason for the recommendation, general cultivation tips, and potential risks or challenges.
    
    Please return the response strictly in a JSON array format like this:
    [
      {
        "cropName": "Crop A",
        "estimatedProfit": "Approx. X INR per acre",
        "reasoning": "Why this crop is suitable...",
        "cultivationTips": "Key tips for growing this crop...",
        "risks": "Potential challenges like pests, market fluctuations..."
      },
      {
        "cropName": "Crop B",
        "estimatedProfit": "Approx. Y INR per acre",
        "reasoning": "...",
        "cultivationTips": "...",
        "risks": "..."
      }
    ]
    Do not include any text, markdown formatting, or explanations outside of the JSON array.
  `;

  try {
    const recommendations = await callGemini(prompt);
    res.status(200).json(recommendations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


/**
 * Route to get a seasonal calendar for a specific crop.
 * Expects a POST request with a JSON body containing:
 * { cropName }
 */
app.post('/seasonal-calendar', async (req, res) => {
  const { cropName } = req.body;

  if (!cropName) {
    return res.status(400).json({ error: 'cropName is a required field.' });
  }

  const prompt = `
    You are an agricultural calendar expert for the Indian climate.
    For the crop "${cropName}", provide the ideal sowing and harvesting months.
    
    Please provide the response strictly in a JSON object format like this:
    {
      "cropName": "${cropName}",
      "sowingMonths": ["Month1", "Month2"],
      "harvestingMonths": ["Month3", "Month4"],
      "notes": "Provide a brief, helpful note about planting seasons or regional variations in India."
    }
    Do not include any text, markdown formatting, or explanations outside of the JSON object.
  `;

  try {
    const calendar = await callGemini(prompt);
    res.status(200).json(calendar);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// --- START SERVER ---
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
