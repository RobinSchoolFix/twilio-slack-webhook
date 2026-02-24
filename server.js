const express = require("express");
const axios = require("axios");

const app = express();
app.use(express.urlencoded({ extended: false }));

// ⭐ Your routing URLs
const SMS_WEBHOOK = "https://twilio.livechatinc.com/twilio-webhook";
const MMS_WEBHOOK = "https://aldo-unsublimed-unhealthily.ngrok-free.dev/twilio";

app.post("/twilio", async (req, res) => {
  try {
    const from = req.body.From || "Unknown sender";
    const body = req.body.Body || "";
    const numMedia = parseInt(req.body.NumMedia || "0", 10);

    // Build the payload we will forward
    const payload = {
      from,
      body,
      numMedia,
      media: []
    };

    // If MMS, collect media URLs
    if (numMedia > 0) {
      for (let i = 0; i < numMedia; i++) {
        payload.media.push({
          url: req.body[`MediaUrl${i}`],
          contentType: req.body[`MediaContentType${i}`]
        });
      }
    }

    // ⭐ Route based on SMS vs MMS
    if (numMedia > 0) {
      // MMS → Slack
      await axios.post(MMS_WEBHOOK, payload);
      console.log("Forwarded MMS to Slack");
    } else {
      // SMS → LiveChat
      await axios.post(SMS_WEBHOOK, payload);
      console.log("Forwarded SMS to LiveChat");
    }

    // Respond to Twilio
    res.set("Content-Type", "text/xml");
    res.send("<Response></Response>");

  } catch (err) {
    console.error("Error forwarding message:", err);
    res.status(200).send("<Response></Response>");
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));