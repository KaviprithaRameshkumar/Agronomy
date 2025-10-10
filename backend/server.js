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

// Validate API key
if (!API_KEY) {
  console.error("Error: GOOGLE_API_KEY is not defined in the .env file.");
  process.exit(1);
}

if (API_KEY.startsWith('YOUR_') || API_KEY.length < 10) {
  console.error("Error: Invalid GOOGLE_API_KEY. Please provide a valid API key.");
  process.exit(1);
}

console.log("API Key status: Configured", 
  "Length:", API_KEY.length,
  "Preview:", `${API_KEY.substring(0, 4)}...${API_KEY.substring(API_KEY.length - 4)}`
);

// --- INITIALIZE GEMINI AI ---
const genAI = new GoogleGenerativeAI(API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

// Test the API key and model
async function testGeminiConnection() {
  try {
    const result = await model.generateContent("Respond with a simple 'OK' if you can receive this message.");
    const response = await result.response;
    console.log("Gemini API Test Response:", response.text());
    console.log("Gemini API Connection: SUCCESS");
  } catch (error) {
    console.error("Gemini API Connection Test Failed:");
    console.error("Error Type:", error.name);
    console.error("Error Message:", error.message);
    console.error("Full Error:", error);
  }
}

// Run the test when server starts
testGeminiConnection();

// --- MIDDLEWARE ---
app.use(cors({
  origin: ['http://localhost:5174', 'http://localhost:5173'], // Allow both common Vite ports
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type', 'Accept'],
  credentials: true
}));
app.use(express.json()); // To parse JSON request bodies

// Add error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ error: err.message });
});

// Log all incoming requests
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`, req.body);
  next();
});

// --- Marketplace routes (vendor & market) ---
import vendorRoutes from './routes/vendorRoutes.js';
import marketRoutes from './routes/marketRoutes.js';
app.use('/api/vendors', vendorRoutes);
app.use('/api/market', marketRoutes);

// --- HELPER FUNCTION FOR AI CALL ---
async function callGemini(prompt) {
  try {
    if (!API_KEY) {
      throw new Error('API key is not configured');
    }

    console.log('Sending prompt to Gemini:', prompt);
    
    // Add safety timeout
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error('Request timed out')), 30000);
    });

    const generatePromise = model.generateContent(prompt);
    const result = await Promise.race([generatePromise, timeoutPromise]);
    
    if (!result || !result.response) {
      throw new Error('No response received from the AI model');
    }

    const response = await result.response;
    const text = response.text();
    console.log('Raw AI response:', text);

    // Clean the response to ensure it's valid JSON
    const cleanedText = text.replace(/```json/g, '').replace(/```/g, '').trim();
    console.log('Cleaned response:', cleanedText);

    try {
      const parsedData = JSON.parse(cleanedText);
      console.log('Successfully parsed JSON:', parsedData);
      return parsedData;
    } catch (parseError) {
      console.error('JSON parsing error:', parseError);
      console.error('Failed to parse text:', cleanedText);
      throw new Error('AI response was not in valid JSON format');
    }
  } catch (error) {
    console.error("Error calling Gemini AI:", error);
    if (error.message.includes('JSON')) {
      throw new Error("AI response was not in the expected format. Please try again.");
    }
    throw new Error("Failed to get a response from the AI model. Please try again.");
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
 * Test route to check if server is responding
 */
app.get('/test', (req, res) => {
  res.json({ status: 'Server is working!' });
});

/**
 * Test route to check if POST requests are working
 */
app.post('/test', async (req, res) => {
  try {
    console.log('Received POST test:', req.body);
    res.json({ 
      status: 'POST request working!',
      received: req.body 
    });
  } catch (error) {
    console.error('Test POST error:', error);
    res.status(500).json({ error: error.message });
  }
});




/**
 * Route to get crop recommendations.
 * Expects a POST request with a JSON body containing:
 * { soiltype, location, water, investment (optional), area (optional) }
 */
app.post('/recommend-crops', async (req, res) => {
  const { soiltype, location, water, investment, area } = req.body;

  if (!soiltype || !location || !water) {
    return res.status(400).json({ 
      error: 'Missing required fields',
      required: ['soiltype', 'location', 'water'],
      received: req.body
    });
  }

  const prompt = `You are an expert agricultural advisor for Indian farming conditions. Provide crop recommendations in JSON format only.

FARM DETAILS:
Soil Type: ${soiltype}
Location: ${location}
Water Availability: ${water}
Investment Capacity: ${investment || 'Not specified'} ${investment ? 'INR' : ''}
Farm Area: ${area || 'Not specified'} ${area ? 'acres' : ''}

RESPONSE REQUIREMENTS:
1. Recommend exactly 4 suitable crops
2. Provide only a JSON array
3. Do not include any other text or explanations
4. Do not use markdown formatting
5. Each crop object must have exactly these fields: cropName, estimatedProfit, reasoning, cultivationTips, risks
6. Make sure that each field has less than 9 words
7. Keep all text responses concise and direct

EXAMPLE FORMAT:
[
  {
    "cropName": "Rice",
    "estimatedProfit": "45000 INR per acre",
    "reasoning": "Suitable for clay soil with good water availability",
    "cultivationTips": "Maintain 5cm water level during growth phase",
    "risks": "Susceptible to blast disease in humid conditions"
  }
]

IMPORTANT: Respond only with a JSON array. No other text allowed.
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
    For the crop "${cropName}", provide a comprehensive seasonal calendar including sowing, fertilizer application, pesticide spraying, and harvesting months.
    
    Please provide the response strictly in a JSON object format like this:
    {
      "cropName": "${cropName}",
      "sowingMonths": ["Month1", "Month2"],
      "fertilizerSchedule": [
        {
          "months": ["Month2", "Month3"],
          "type": "Base fertilizer application",
          "details": "Apply NPK 20-20-20"
        },
        {
          "months": ["Month4"],
          "type": "Top dressing",
          "details": "Apply Urea"
        }
      ],
      "pesticideSchedule": [
        {
          "months": ["Month3", "Month4"],
          "type": "Preventive spraying",
          "details": "Apply recommended fungicide/insecticide"
        }
      ],
      "harvestingMonths": ["Month5", "Month6"],
      "notes": "Brief note about regional variations and important timing considerations"
    }

    Requirements:
    1. Provide real fertilizer names and compositions
    2. Include actual pesticide types based on common crop diseases/pests
    3. Keep all months in chronological order of the farming cycle
    4. Make recommendations specific to Indian agricultural practices
    5. Include both preventive and curative pest management steps
    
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
