const axios = require("axios");
require("dotenv").config();

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";
const BASE_URL = process.env.GEMINI_URL || `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

if (!GEMINI_API_KEY) console.warn("⚠️ GEMINI_API_KEY missing in .env");

function extractText(candidate) {
  try {
    const content = candidate.content || candidate;
    const parts = content.parts || [];
    return parts.map((p) => p.text || "").join("").trim();
  } catch (e) {
    return null;
  }
}

async function callGemini(prompt, { responseMimeType = null, responseSchema = null } = {}) {
  console.log("🚀 Sending prompt to Gemini API:", prompt);

  const body = {
    contents: [
      { role: "user", parts: [{ text: prompt }] }
    ]
  };

  if (responseMimeType || responseSchema) {
    body.generation_config = {};
    if (responseMimeType) body.generation_config.response_mime_type = responseMimeType;
    if (responseSchema) body.generation_config.response_schema = responseSchema;
  }

  const res = await axios.post(BASE_URL, body, {
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": GEMINI_API_KEY
    },
    timeout: 30000
  });

  console.log("🔍 Gemini API response:", res.data);

  const candidate = res.data?.candidates?.[0];
  if (!candidate) throw new Error("No candidate returned from Gemini API.");

  const text = extractText(candidate);
  return { raw: res.data, text };
}

async function recommendCrop({ soilType, location, waterAvailability, investment, area }) {
  const prompt = `
You are an expert agronomist. Given the inputs, produce TOP 3 crop recommendations ranked by suitability.
Inputs:
soilType: "${soilType}"
location: "${location}"
waterAvailability: "${waterAvailability}"
investment: "${investment}"
area: "${area}"

Return strict JSON:
{
  "recommendedCrops": [
    { "name": "Maize", "suitabilityScore": 85, "reasons": ["reason1","reason2"], "expectedProfitPerHectare": 12000, "plantingWindow": {"startMonth":"June","endMonth":"August"} }
  ]
}
Return only JSON.
`;

  const schema = {
    type: "object",
    properties: {
      recommendedCrops: {
        type: "array",
        items: {
          type: "object",
          properties: {
            name: { type: "string" },
            suitabilityScore: { type: "number" },
            reasons: { type: "array", items: { type: "string" } },
            expectedProfitPerHectare: { type: "number" },
            plantingWindow: {
              type: "object",
              properties: { startMonth: { type: "string" }, endMonth: { type: "string" } }
            }
          }
        }
      }
    }
  };

  const { text } = await callGemini(prompt, { responseMimeType: "application/json", responseSchema: schema });
  const parsed = JSON.parse(text);

  const top = parsed.recommendedCrops && parsed.recommendedCrops[0];
  return {
    recommendedCrop: top ? top.name : null,
    profitability: top && top.expectedProfitPerHectare ? `Est. ₹${top.expectedProfitPerHectare} / ha` : "N/A",
    details: parsed
  };
}

async function generateSeasonalCalendar(crop, location = "") {
  const prompt = `
You are an expert agronomist. Create a year-long month-by-month calendar for "${crop}" adapted for location "${location}".
For each month return: month (full name), task (one-line), reminders (array of short reminders).
Return strict JSON:
{
  "crop":"${crop}",
  "calendar":[ { "month":"January","task":"...","reminders":["..."] }, ... ]
}
Return only JSON.
`;

  const schema = {
    type: "object",
    properties: {
      crop: { type: "string" },
      calendar: {
        type: "array",
        items: {
          type: "object",
          properties: {
            month: { type: "string" },
            task: { type: "string" },
            reminders: { type: "array", items: { type: "string" } }
          },
          required: ["month", "task"]
        }
      }
    },
    required: ["crop", "calendar"]
  };

  const { text } = await callGemini(prompt, { responseMimeType: "application/json", responseSchema: schema });
  const parsed = JSON.parse(text);
  parsed.calendar = parsed.calendar.map((it) => ({
    month: it.month,
    task: it.task,
    reminders: it.reminders || []
  }));
  return parsed;
}

module.exports = { recommendCrop, generateSeasonalCalendar };
