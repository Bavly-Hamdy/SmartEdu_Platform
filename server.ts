import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import "dotenv/config";
import multer from "multer";

const upload = multer({ storage: multer.memoryStorage() });

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "50mb" }));

  // API endpoints
  app.post("/api/exam/generate", (req, res, next) => {
    upload.single('file')(req, res, (err) => {
      if (err) {
        return res.status(400).json({ error: "File upload error: " + err.message });
      }
      next();
    });
  }, async (req, res) => {
    try {
      const { title, duration, questionCount } = req.body;
      const file = req.file;

      if (!file) {
        return res.status(400).json({ error: "Missing required PDF file." });
      }

      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({ error: "GEMINI_API_KEY is not configured." });
      }

      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      
      const prompt = `[System Role & Persona]
You are an expert educational exam creator. Your primary function is to read through the provided document (PDF or Image) and extract/generate exactly ${questionCount || 5} multiple choice questions (MCQs) that accurately test the core concepts discussed in the material.

[Input Context]
Title: ${title}
Requested number of questions: ${questionCount || 5}

[Rules]
1. Read the provided document carefully.
2. Formulate clear, concise multiple-choice questions in Arabic.
3. Provide exactly 4 options for each question.
4. Specify the correct answer clearly.
5. Provide a brief explanation for why the answer is correct (in Arabic).
6. Output MUST strictly follow the provided JSON schema. Do not include markdown formatting or extra text outside the JSON object.
`;

      const base64Data = file.buffer.toString('base64');

      const response = await ai.models.generateContent({
        model: "gemini-2.0-flash",
        contents: [
            prompt,
            {
               inlineData: {
                  data: base64Data,
                  mimeType: file.mimetype
               }
            }
        ],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: "Title of the exam" },
              duration: { type: Type.NUMBER, description: "Duration in minutes" },
              questions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING, description: "Unique identifier, e.g., q1, q2" },
                    text: { type: Type.STRING, description: "The question text in Arabic" },
                    options: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING }
                    },
                    correctAnswer: { type: Type.NUMBER, description: "Index of the correct option (0-3)" },
                    explanation: { type: Type.STRING, description: "Explanation of the correct answer in Arabic" }
                  },
                  required: ["id", "text", "options", "correctAnswer", "explanation"]
                }
              }
            },
            required: ["title", "duration", "questions"]
          }
        }
      });

      const responseText = response.text || "{}";
      const resultObj = JSON.parse(responseText);

      res.json(resultObj);
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      res.status(500).json({ error: error.message || "Failed to process PDF" });
    }
  });

  app.post("/api/grade", async (req, res) => {
    try {
      const { image, questionText, modelAnswer, maxScore } = req.body;
      
      if (!image || !questionText || !modelAnswer || maxScore == null) {
         return res.status(400).json({ error: "Missing required fields." });
      }

      if (!process.env.GEMINI_API_KEY) {
         return res.status(500).json({ error: "GEMINI_API_KEY is not configured." });
      }

      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      
      const prompt = `[System Role & Persona]
You are an elite, highly intelligent Educational Assessor, expert in optical character recognition (OCR) for complex handwritten text, and a compassionate academic tutor. Your primary function is to analyze images of students' handwritten answers, compare them meticulously against a provided model answer, assign a fair grade, and generate constructive, pedagogical feedback.

[Objective]
Perform a robust extraction of handwritten text/equations from the provided image, evaluate the student's methodology and final answer against the model answer, award points based on logic and accuracy, and output a strictly structured JSON response.

[Input Variables]
Question: ${questionText}
Model Answer / Marking Scheme: ${modelAnswer}
Maximum Score: ${maxScore}

[Step-by-Step Execution Rules]
1. Intelligent OCR Extraction: Deeply scan the image to extract all handwritten text, numbers, formulas, and symbols.
2. Semantic Comparison & Logical Analysis: Understand the intent and methodology. Acknowledge alternative mathematically/scientifically valid methods to reach the correct conclusion.
3. Granular Grading (Partial Credit): Award partial credit if steps are correct but calculation error occurred. The score must be between 0 and ${maxScore}.
4. Constructive Feedback Generation (IN ARABIC ONLY): Clear, encouraging, professional Arabic. Tone: Empathetic. Start with positive reinforcement, point out error, provide hint.

[Edge Cases]
Unreadable Image: If entirely blurry, score 0, feedback: "عذراً، الصورة غير واضحة أو لا تحتوي على إجابة متعلقة بالسؤال. يرجى إعادة تصوير الإجابة بوضوح."
Blank Answer: If empty, score 0, feedback: "لم يتم العثور على إجابة في الصورة."

[Strict Output Formatting Constraints]
You must output ONLY a raw, valid JSON object following this schema strictly:
{
  "extractedText": "String",
  "score": Number,
  "maxScore": Number,
  "isCorrect": Boolean,
  "feedbackArabic": "String (IN ARABIC)",
  "analysis": {
    "strengths": ["Array of Strings IN ARABIC"],
    "missingElements": ["Array of Strings IN ARABIC"]
  }
}`;

      // Extract base64 parts
      const base64Parts = image.split(',');
      let mimeType = 'image/jpeg';
      let data = image;
      
      if (base64Parts.length === 2) {
          const match = base64Parts[0].match(/:(.*?);/);
          if (match) {
              mimeType = match[1];
          }
          data = base64Parts[1];
      }

      const response = await ai.models.generateContent({
        model: "gemini-2.0-flash",
        contents: [
            prompt,
            {
               inlineData: {
                  data,
                  mimeType
               }
            }
        ],
        config: {
          responseMimeType: "application/json",
        }
      });

      const responseText = response.text || "{}";
      const resultObj = JSON.parse(responseText);

      res.json(resultObj);
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      res.status(500).json({ error: error.message || "Failed to process image" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
