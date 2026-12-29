// Calls the Netlify Function. The Gemini key never reaches the browser.
async function call<T>(body: object): Promise<T> {
  const res = await fetch('/api/ai', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(25000),
  });
  if (!res.ok) throw new Error(`AI request failed: ${res.status}`);
  return res.json();
}

export const geminiService = {
  analyzeWasteImage: async (image: string, language: string = 'en') => {
    try {
      return await call<{ objectName: string; wasteType: string; hazardLevel: string; action: string }>({ action: 'scan', image, language });
    } catch (error) {
      console.warn(error);
      return { objectName: 'Unknown Item', wasteType: 'Unidentified', hazardLevel: 'Unknown', action: 'AI is unavailable right now. You can still submit your request.' };
    }
  },
  processRequest: async (d: { objectName?: string; category?: string; address?: string; instructions?: string }, language: string = 'en') => {
    try {
      return await call<{ estimatedTime: string }>({ action: 'estimate', objectName: d.objectName, category: d.category, address: d.address?.slice(0, 500), instructions: d.instructions?.slice(0, 500), language });
    } catch (error) {
      console.warn(error);
      return { estimatedTime: 'Within 24-48 hours (default)' };
    }
  },
};
