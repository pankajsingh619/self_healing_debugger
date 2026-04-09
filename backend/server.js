import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

if (!process.env.ANTHROPIC_API_KEY) {
  console.error('❌ ANTHROPIC_API_KEY required in .env');
  process.exit(1);
}

app.use(cors());
app.use(express.json({ limit: '10mb' }));

app.get('/health', (req, res) => {
  res.json({ status: 'ok', backend: 'Self-Healing Debugger API' });
});

app.post('/analyze', async (req, res) => {
  try {
    const { code, language } = req.body;

    if (!code || !language) {
      return res.status(400).json({ error: 'code and language required' });
    }

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-3-5-sonnet-20241022', // Updated model
        max_tokens: 4000,
        messages: [{
          role: 'user',
          content: `You are a self-healing debugger. Analyze this ${language} code and:
1. Identify syntax, logical, runtime errors, bugs
2. Explain issues simply
3. Provide fixed code
4. Suggest best practices

Return EXACT JSON (no markdown):
{
  "hasIssues": true/false,
  "issues": [{"type":"syntax/logic/etc","severity":"critical/high/medium/low","line":null,"description":"","suggestion":""}],
  "fixedCode": "corrected code",
  "improvements": ["list"],
  "explanation": "changes made"
}

Code:
\`\`\`${language}
${code}
\`\`\``
        }]
      })
    });

    if (!response.ok) {
      throw new Error(`Anthropic API error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.content[0]?.text || '{}';

    // Extract JSON
    let jsonStr = content.trim().replace(/```(?:json)?\n?/g, '').replace(/```/g, '');
    const result = JSON.parse(jsonStr);

    res.json(result);
  } catch (error) {
    console.error('Analyze error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Backend running on http://localhost:${PORT}`);
  console.log(`📊 Health: http://localhost:${PORT}/health`);
});

