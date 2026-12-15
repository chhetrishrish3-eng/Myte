export async function POST(req) {
  try {
    const { topic, count } = await req.json();
    const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;

    const prompt = `Create a ${count || 5}-question multiple-choice practice test about "${topic}". 
    Return ONLY valid JSON (no markdown, no backticks) as an array of objects with this exact format:
    [{"question": "...", "options": ["A", "B", "C", "D"], "answer": 0, "explanation": "..."}]
    where "answer" is the 0-based index (0, 1, 2, or 3) of the correct option.`;

    const host = "generativelanguage" + ".googleapis.com";
    const url = `https://${host}/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json" }
      })
    });

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    return Response.json({ questions: JSON.parse(text) });
  } catch (error) {
    return Response.json({ error: "Failed to generate test" }, { status: 500 });
  }
}
