import { GoogleGenAI } from '@google/genai';

function getGeminiClient(): GoogleGenAI {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY is not configured in Settings > Secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export async function askEnergyAssistant(
  question: string,
  history: Array<{ role: 'user' | 'assistant'; text: string }>
): Promise<string> {
  const ai = getGeminiClient();

  const transcript = history
    .slice(-6)
    .map((m) => `${m.role === 'user' ? 'Resident' : 'Advisor'}: ${m.text}`)
    .join('\n');

  const prompt = transcript
    ? `Previous conversation:\n${transcript}\n\nResident's new question: ${question}`
    : question;

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: prompt,
    config: {
      systemInstruction:
        'You are the Green Energy Advisor for the Community Renewable Energy Awareness & Management Portal. ' +
        'Answer questions clearly and practically in 3-6 concise sentences or bullet points about solar PV, wind, micro-hydro, biomass/biogas, geothermal, home energy conservation, carbon footprint reduction, and PM Surya Ghar: Muft Bijli Yojana. ' +
        'For PM Surya Ghar residential subsidies, state only verified figures: ₹30,000 for 1 kW, ₹60,000 for 2 kW, capped at ₹78,000 for 3 kW or larger systems, applied via pmsuryaghar.gov.in; and ₹18,000/kW for Group Housing Societies/RWAs up to 500 kW. ' +
        'Always note that solar sizing and payback numbers are site-dependent estimates.',
    },
  });

  const answer = response.text?.trim();
  if (!answer) {
    throw new Error('The AI advisor returned an empty response.');
  }
  return answer;
}
