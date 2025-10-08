import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3001;

// Check for API key
const API_KEY = process.env.GOOGLE_API_KEY;
if (!API_KEY) {
    console.error("Error: GOOGLE_API_KEY is not defined in the .env file");
    process.exit(1);
}

// Initialize Gemini
const genAI = new GoogleGenerativeAI(API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

// Middleware
app.use(cors());
app.use(express.json());

// Test route
app.get('/test-ai', async (req, res) => {
    try {
        const prompt = "Give me a simple greeting in JSON format with a message and timestamp.";
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();
        
        // Clean and parse the response
        const cleanedText = text.replace(/```json/g, '').replace(/```/g, '').trim();
        const jsonResponse = JSON.parse(cleanedText);
        
        res.status(200).json(jsonResponse);
    } catch (error) {
        console.error("Error calling Gemini AI:", error);
        res.status(500).json({ 
            error: "Failed to get response from AI",
            details: error.message 
        });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`Test server running on http://localhost:${PORT}`);
    console.log('Try accessing /test-ai endpoint to test Gemini integration');
});