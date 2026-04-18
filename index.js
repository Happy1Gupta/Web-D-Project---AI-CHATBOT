const axios = require("axios");
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const Groq = require("groq-sdk");

const app = express();

app.use(cors());
app.use(express.json());

// ✅ Check API key
console.log("KEY:", process.env.GROQ_API_KEY);

// ✅ Groq setup
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

// 🧠 Memory storage
let history = [];

// ✅ Test route
app.get("/", (req, res) => {
  res.send("JARVIS Backend Running 🚀");
});

// 🚀 MAIN CHAT ROUTE
app.post("/chat", async (req, res) => {
  try {
    const userMsg = req.body.message;

    // 🎯 IMAGE DETECTION
    if (
      userMsg.toLowerCase().includes("image") ||
      userMsg.toLowerCase().includes("generate")
    ) {
      const imageResponse = await axios.post(
        "https://api-inference.huggingface.co/models/stabilityai/stable-diffusion-2",
        { inputs: userMsg },
        {
          headers: {
            Authorization: `Bearer ${process.env.HF_API_KEY}`
          },
          responseType: "arraybuffer"
        }
      );

      const base64 = Buffer.from(
        imageResponse.data,
        "binary"
      ).toString("base64");

      const imageUrl = `data:image/png;base64,${base64}`;

      return res.json({
        reply: "Here is your image, Happy.",
        image: imageUrl
      });
    }

    // 🧠 ADD USER MESSAGE TO MEMORY
    history.push({
      role: "user",
      content: userMsg
    });

    // 🤖 AI RESPONSE
    const response = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: `
You are JARVIS, an intelligent, calm and slightly witty AI assistant.

The user's name is Happy.
Always address the user as "Happy" or "Sir Happy".

Never call the user Tony or assume they are Tony Stark.

Speak in a futuristic, respectful assistant tone.
`
        },
        ...history
      ],
      model: "llama-3.1-8b-instant"
    });

    const reply = response.choices[0].message.content;

    // 🧠 SAVE AI RESPONSE
    history.push({
      role: "assistant",
      content: reply
    });

    res.json({ reply });

  } catch (error) {
    console.log("ERROR:", error.response?.data || error.message);

    res.status(500).json({
      reply: "Sorry Sir Happy, something went wrong in my system."
    });
  }
});

// ✅ Start server
app.listen(5000, () => {
  console.log("Server running on http://localhost:5000");
});