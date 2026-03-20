import { Router } from 'express';
import axios from 'axios';

const router = Router();

router.post('/', async (req, res) => {
    try {
        const { text } = req.body;

        if (!text || typeof text !== 'string') {
            return res.status(400).json({ error: 'Text is required' });
        }

        const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
        if (!OPENAI_API_KEY) {
            // Fallback for demonstration if API key is not configured
            return res.json({
                risk_score: 95,
                confidence: "high",
                fraud_type: "Жалған қоңырау (Phone Scam)",
                explanation: "Мәтінде банк қызметкерінің атынан хабарласу және жеке мәліметтерді сұрау бар. Бұл классикалық алаяқтық. (API кілті орнатылмаған).",
                highlights: ["қауіпсіздік қызметі", "кодты айтыңыз", "бұғатталды"]
            });
        }

        const systemPrompt = `You are an expert fraud detection AI engineer for Kazakhstan.
Analyze the user's text for scams, phishing, or financial fraud.
Detection rules:
- Urgency phrases ("тез арада", "бұғатталды", "уақыт аз")
- Authority impersonation (Bank, Police, KNB, Support)
- Request for sensitive data (SMS code, CVV, password, IIN)
- Emotional pressure or unexpected rewards ("ұтыс ұтып алдыңыз")

Respond ONLY in valid JSON strictly matching this exact schema:
{
  "risk_score": <number 0-100 calculated based on the severity of the rules met>,
  "confidence": "low" | "medium" | "high",
  "fraud_type": "<e.g. 'Фишинг', 'Жалған қоңырау', 'Қаржылық пирамида', 'Қауіпсіз'>",
  "explanation": "<short clear explanation in Kazakh, max 2 sentences>",
  "highlights": ["<exact suspicious phrase 1>", "<exact suspicious phrase 2>"]
}
Keep responses extremely short and focused. Return ONLY the JSON object.`;

        const response = await axios.post(
            'https://api.openai.com/v1/chat/completions',
            {
                model: 'gpt-4o-mini',
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: text }
                ],
                temperature: 0.1,
                response_format: { type: 'json_object' }
            },
            {
                headers: {
                    'Authorization': `Bearer ${OPENAI_API_KEY}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        const content = response.data.choices[0].message.content;
        const parsed = JSON.parse(content);

        res.json({
            risk_score: parsed.risk_score || 0,
            confidence: parsed.confidence || "low",
            fraud_type: parsed.fraud_type || "Белгісіз",
            explanation: parsed.explanation || "Қате орын алды",
            highlights: parsed.highlights || []
        });

    } catch (error: any) {
        console.error('Chat AI error:', error?.response?.data || error.message);
        res.status(500).json({ error: 'Failed to analyze text' });
    }
});

export default router;
