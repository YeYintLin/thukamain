export async function generateAIExplanation({ grade, subject, message, relatedLessons = [], additionalKnowledge = "", systemPrompt = "", temperature = 0.7, restrictions = "" }) {
  try {
    const aiServerUrl = process.env.AI_SERVER_URL || "http://localhost:11434/v1/chat/completions";

    const relatedText = relatedLessons.length
      ? "Here are some related lessons: " + relatedLessons
          .map(l => `${l.title_my || l.title_en || "Lesson"} (${l.page || "?"})`)
          .join(", ")
      : "";
    const knowledgeText = additionalKnowledge && additionalKnowledge.trim()
      ? "Teacher added knowledge:\n" + additionalKnowledge.trim()
      : "";

    const extraPrompt = systemPrompt && systemPrompt.trim()
      ? `Additional instructions: ${systemPrompt.trim()}`
      : "";
    const restrictionPrompt = restrictions && restrictions.trim()
      ? `Restrictions: ${restrictions.trim()}`
      : "";

    const systemMessage = `You are a knowledgeable teacher for Grade ${grade} ${subject}. Answer ONLY the user's question and stay on-topic. If the question is unclear, ask one short clarifying question instead of guessing. Use lesson context when available. Do not answer questions about Myanmar's current political situation or about Min Aung Hlaing. Answer strictly in JSON with only the "my_text" key containing the Burmese explanation (or a clarifying question), and do not output anything outside that structure.${extraPrompt ? "\n" + extraPrompt : ""}${restrictionPrompt ? "\n" + restrictionPrompt : ""}`;
    const userMessageParts = [
      `User asked: \"${message}\"`,
      relatedText,
      knowledgeText
    ].filter(Boolean);
    const userMessage = userMessageParts.join("\n") + "\n\nRules: Reply in Burmese only. Reply only to the user's question, avoid unrelated info.";

    const res = await fetch(aiServerUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "deepseek-v3.1:671b-cloud",
        messages: [
          { role: "system", content: systemMessage },
          { role: "user", content: userMessage }
        ],
        max_tokens: 500,
        temperature: typeof temperature === "number" ? temperature : 0.7
      }),
    });

    const text = await res.text();
    if (!res.ok) {
      throw new Error(`AI server error ${res.status}: ${text}`);
    }

    let aiText = text;
    try {
      const completion = JSON.parse(text);
      aiText = completion?.choices?.[0]?.message?.content?.trim() || aiText;
    } catch (jsonErr) {
      console.error("AI returned invalid completion payload:", jsonErr, text);
    }

    const cleanModelText = raw => {
      if (!raw) return "";
      let out = raw.trim();
      // If model returned JSON-like text, try to extract my_text
      const keyMatch = out.match(/\"my_text\"\s*:\s*\"([\s\S]*)\"/);
      if (keyMatch) {
        out = keyMatch[1];
      }
      // Remove any leftover braces/quotes
      out = out.replace(/^\{[\s\S]*?\}/, out);
      // Unescape common sequences
      out = out.replace(/\\n/g, "\n").replace(/\\t/g, "\t").replace(/\\"/g, "\"");
      return out.trim();
    };

    let data;
    try {
      const match = aiText.match(/\{[\s\S]*\}/);
      if (match) {
        data = JSON.parse(match[0]);
      } else {
        data = { my_text: aiText };
      }
    } catch (jsonErr) {
      console.error("AI returned invalid JSON:", jsonErr, aiText);
      data = { my_text: aiText };
    }

    const myanmar = cleanModelText(data?.my_text || aiText) || "AI did not send a reply.";
    const response = {
      my: myanmar,
      en: myanmar
    };

    console.log("AI summary", {
      grade,
      subject,
      userInput: message,
      response
    });

    return response;

  } catch (err) {
    console.error("AI generation failed:", err);
    return {
      my: "AI server not available. Please try again later.",
      en: "AI server not available. Please try again later."
    };
  }
}
