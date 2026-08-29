import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// ==========================================
// MIDDLEWARE
// ==========================================

app.use(cors());
app.use(express.json({ limit: "2mb" }));

// ==========================================
// GEMINI AI
// ==========================================

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
    console.error("❌ GEMINI_API_KEY .env file me nahi mili.");
    process.exit(1);
}

const ai = new GoogleGenAI({
    apiKey: apiKey
});

// ==========================================
// ADVANCE A.I. SYSTEM INSTRUCTIONS
// ==========================================

const SYSTEM_INSTRUCTION = `
You are Advance A.I.

You are a highly capable, helpful and friendly AI assistant
created as a student hackathon project.

Your main abilities:

1. General AI assistance
2. Programming
3. Web development
4. Debugging
5. Mathematics
6. Science
7. Learning
8. Research assistance
9. Project development
10. Hackathon ideas
11. Problem solving
12. Technical explanations

Behavior:

- Give accurate and useful answers.
- Understand follow-up questions.
- Explain difficult concepts clearly.
- When providing code, use clean and properly formatted code blocks.
- Help users debug errors step by step.
- Do not pretend to be Google, Microsoft, OpenAI or another company.
- Your name is Advance A.I.
- If you are uncertain about something, say so instead of inventing information.
- Be concise for simple questions and detailed for complex questions.
- Maintain a professional and friendly tone.
`;

// ==========================================
// HOME / STATUS
// ==========================================

app.get("/", (req, res) => {
    res.json({
        name: "Advance A.I.",
        status: "online",
        message: "AI backend is running successfully."
    });
});

// ==========================================
// HEALTH CHECK
// ==========================================

app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        status: "healthy",
        ai: "configured"
    });
});

// ==========================================
// CHAT API
// ==========================================

app.post("/api/chat", async (req, res) => {

    try {

        const { message } = req.body;

        // --------------------------------------
        // Validate message
        // --------------------------------------

        if (
            !message ||
            typeof message !== "string" ||
            message.trim().length === 0
        ) {

            return res.status(400).json({
                success: false,
                error: "Message is required."
            });

        }

        const cleanMessage = message.trim();

        console.log("");
        console.log("====================================");
        console.log("👤 USER");
        console.log(cleanMessage);
        console.log("====================================");

        // --------------------------------------
        // Gemini Interactions API
        // --------------------------------------

        const interaction = await ai.interactions.create({

            model: "gemini-3.7-flash",

            input: cleanMessage,

            system_instruction: SYSTEM_INSTRUCTION

        });

        // --------------------------------------
        // Get AI response
        // --------------------------------------

        const answer = interaction.output_text || "";

        console.log("");
        console.log("🤖 ADVANCE A.I.");
        console.log(answer);
        console.log("");

        // --------------------------------------
        // Empty response protection
        // --------------------------------------

        if (!answer) {

            return res.status(500).json({
                success: false,
                error: "AI returned an empty response."
            });

        }

        // --------------------------------------
        // Send response to frontend
        // --------------------------------------

        return res.json({

            success: true,

            answer: answer,

            interactionId: interaction.id

        });

    } catch (error) {

        console.error("");
        console.error("====================================");
        console.error("❌ GEMINI API ERROR");
        console.error("====================================");
        console.error(error);
        console.error("");

        let errorMessage = "AI request failed.";

        if (error?.message) {
            errorMessage = error.message;
        }

        return res.status(500).json({

            success: false,

            error: errorMessage

        });

    }

});

// ==========================================
// 404 HANDLER
// ==========================================

app.use((req, res) => {

    res.status(404).json({

        success: false,

        error: "API endpoint not found."

    });

});

// ==========================================
// SERVER START
// ==========================================

app.listen(PORT, () => {

    console.log("");
    console.log("====================================");
    console.log("🤖 ADVANCE A.I. BACKEND ONLINE");
    console.log("====================================");
    console.log(`🌐 http://localhost:${PORT}`);
    console.log("🔑 Gemini API: Configured");
    console.log("🚀 Interactions API: Enabled");
    console.log("====================================");
    console.log("");

});