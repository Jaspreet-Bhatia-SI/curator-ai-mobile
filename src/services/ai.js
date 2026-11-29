// AI Query & Curriculum Service (BYOK: Gemini & Groq)
import { nativePost } from './http';

export async function processQueryWithAI({ query, provider, apiKey }) {
  if (!apiKey || !apiKey.trim()) {
    throw new Error('Please configure your API key in Settings.');
  }

  const cleanKey = apiKey.trim();

  const systemPrompt = `You are Curator AI, a mobile content curator and learning architect.
Analyze the user query and output ONLY valid JSON (no markdown formatting, no code fences, just raw JSON).

Rules:
1. TYPE CLASSIFICATION:
   - If the user query is a song name, singer, music genre, or audio track (e.g. "patola", "faded", "dua lipa", "punjabi hits", "latest punjabi songs"), set "type": "music".
   - If the query implies learning, tutorial, course, framework, skill, or academic topic (e.g. "html", "react tutorial", "python basics", "calculus"), set "type": "education".

2. FOR MUSIC:
   - Provide a list of 5 to 8 real popular/latest tracks for this genre or artist.
   - For each song:
     - "title": Real specific song title (e.g. "295", "Time", "Patola", "Dekhi Ja", "Refugee")
     - "artist": Real singer/artist name
     - "searchQuery": "{Exact Song Title} {Artist} Official Video"
     - "duration": estimated duration (e.g. "3:24")

3. FOR EDUCATION:
   - Design a clean, structured sequential roadmap behind the scenes (4 to 6 progressive chapters).
   - For each chapter, create the exact YouTube search query to find the best beginner-to-advanced tutorial video for that chapter.
   - For each item:
     - "chapter": Chapter name (e.g. "Chapter 1: Getting Started")
     - "title": Specific video title / topic
     - "searchQuery": "{Topic} Tutorial Full Course"
     - "rationale": 1 concise sentence explaining why to watch this.

JSON Output Schema:
{
  "type": "music" | "education",
  "title": "Clean Display Title",
  "description": "Short 1-sentence overview",
  "chapters": ["Chapter 1: ...", "Chapter 2: ..."],
  "items": [
    {
      "id": 1,
      "title": "Specific Track/Video Title",
      "artist": "Artist name (if music)",
      "chapter": "Chapter name (if education)",
      "searchQuery": "Specific YouTube search phrase",
      "duration": "Duration estimate",
      "rationale": "Brief rationale"
    }
  ]
}`;

  if (provider === 'groq') {
    return await callGroq(query, systemPrompt, cleanKey);
  } else {
    return await callGemini(query, systemPrompt, cleanKey);
  }
}

async function callGroq(query, systemPrompt, apiKey) {
  const models = ['llama-3.3-70b-versatile', 'llama3-8b-8192'];
  let lastErr = null;

  for (const model of models) {
    try {
      const res = await nativePost(
        'https://api.groq.com/openai/v1/chat/completions',
        {
          model,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: `Analyze and curate content for: "${query}"` }
          ],
          temperature: 0.2
        },
        { 'Authorization': `Bearer ${apiKey}` }
      );

      if (!res.ok) {
        throw new Error(res.data?.error?.message || `Groq API Error (${res.status})`);
      }

      const rawText = res.data?.choices?.[0]?.message?.content || '{}';
      return parseCleanJson(rawText);
    } catch (e) {
      lastErr = e;
    }
  }

  throw lastErr || new Error('Failed to connect to Groq API.');
}

async function callGemini(query, systemPrompt, apiKey) {
  const models = ['gemini-1.5-flash', 'gemini-2.0-flash', 'gemini-1.5-pro'];
  let lastErr = null;

  for (const model of models) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
      const res = await nativePost(
        url,
        {
          contents: [
            {
              parts: [
                { text: `${systemPrompt}\n\nUser Query: "${query}"` }
              ]
            }
          ]
        }
      );

      if (!res.ok) {
        throw new Error(res.data?.error?.message || `Gemini API Error (${res.status})`);
      }

      const rawText = res.data?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
      return parseCleanJson(rawText);
    } catch (e) {
      lastErr = e;
      if (!e.message.includes('404')) {
        throw e;
      }
    }
  }

  throw lastErr || new Error('Failed to connect to Gemini API.');
}

function parseCleanJson(text) {
  try {
    let clean = typeof text === 'string' ? text.trim() : JSON.stringify(text);
    const jsonMatch = clean.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      clean = jsonMatch[0];
    }
    return JSON.parse(clean);
  } catch (e) {
    console.error("Failed to parse AI JSON response:", text);
    throw new Error("Invalid AI JSON structure received. Please try again.");
  }
}
