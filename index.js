const express = require("express");
const axios = require("axios");

const app = express();
app.use(express.json());

const TELEGRAM_TOKEN = process.env.TELEGRAM_TOKEN;
const OPENCLAW_TOKEN = process.env.OPENCLAW_TOKEN;

const GATEWAY_URL = "http://127.0.0.1:18789/v1/chat/completions";

app.post("/", async (req, res) => {
  const message = req.body.message;

  if (!message) {
    return res.sendStatus(200);
  }

  try {
    const response = await axios.post(
      GATEWAY_URL,
      {
        model: "openclaw",
        messages: [{ role: "user", content: message.text }]
      },
      {
        headers: {
          Authorization: `Bearer ${OPENCLAW_TOKEN}`,
          "Content-Type": "application/json"
        }
      }
    );

    const reply = response.data.choices[0].message.content;

    await axios.post(
      `https://api.telegram.org/bot${TELEGRAM_TOKEN}/sendMessage`,
      {
        chat_id: message.chat.id,
        text: reply
      }
    );

    res.sendStatus(200);
  } catch (err) {
    console.error(err.message);
    res.sendStatus(200);
  }
});

app.listen(process.env.PORT || 3000, () => {
  console.log("Server running");
});
