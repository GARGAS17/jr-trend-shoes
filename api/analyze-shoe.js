const VALID_CATEGORIES = ['Urbanos', 'Clásicos', 'Deportivos', 'Running'];
const VALID_GENDERS = ['Hombre', 'Mujer', 'Unisex'];

function normalizeCategory(value) {
  if (!value) return 'Urbanos';
  const found = VALID_CATEGORIES.find(
    (c) => c.toLowerCase() === String(value).trim().toLowerCase()
  );
  if (found) return found;
  if (String(value).toLowerCase().includes('clasic')) return 'Clásicos';
  if (String(value).toLowerCase().includes('deport')) return 'Deportivos';
  if (String(value).toLowerCase().includes('run')) return 'Running';
  return 'Urbanos';
}

function normalizeGender(value) {
  if (!value) return 'Unisex';
  const found = VALID_GENDERS.find(
    (g) => g.toLowerCase() === String(value).trim().toLowerCase()
  );
  return found || 'Unisex';
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const supabaseUrl = process.env.VITE_SUPABASE_URL;
  const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY;
  const geminiApiKey = process.env.GEMINI_API_KEY;

  if (!supabaseUrl || !supabaseAnonKey || !geminiApiKey) {
    return res.status(500).json({ error: 'Server environment variables not configured' });
  }

  const authHeader = req.headers.authorization || req.headers.Authorization || '';
  const match = String(authHeader).match(/^Bearer\s+(.+)$/i);
  const token = match ? match[1].trim() : '';

  if (!token) {
    return res.status(401).json({ error: 'Missing authorization token' });
  }

  try {
    const authRes = await fetch(`${supabaseUrl.replace(/\/+$/, '')}/auth/v1/user`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        apikey: supabaseAnonKey,
      },
    });

    if (!authRes.ok) {
      return res.status(401).json({ error: 'Invalid or expired session' });
    }
  } catch {
    return res.status(401).json({ error: 'Failed to verify Supabase session' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: 'Invalid JSON body' });
    }
  }

  const { imageBase64, mimeType } = body || {};
  if (!imageBase64 || typeof imageBase64 !== 'string') {
    return res.status(400).json({ error: 'imageBase64 is required' });
  }

  const cleanBase64 = imageBase64.replace(/^data:[^;]+;base64,/, '');

  const prompt = [
    'Analiza esta foto de calzado para una tienda virtual en Colombia (JR Trend Shoes).',
    'Devuelve exclusivamente un objeto JSON válido con exactamente estas 6 claves:',
    '{',
    '  "brand": "Marca del zapato (ej: Nike, Adidas, New Balance, Jordan, Puma, Lacoste, Reebok, Fila, Converse, Vans, etc.)",',
    '  "model": "Nombre corto y claro del modelo sin repetir la marca (ej: Samba OG, Air Force 1 Low, 9060, Campus 00s)",',
    '  "colorName": "Nombre descriptivo del color principal y detalles en español (ej: Blanco / Negro, Gris Carbón, Beige Arena)",',
    '  "colorHex": "Código hexadecimal #RRGGBB del color predominante del zapato",',
    '  "category": "Exactamente una de: Urbanos | Clásicos | Deportivos | Running",',
    '  "gender": "Exactamente uno de: Hombre | Mujer | Unisex"',
    '}',
  ].join('\n');

  try {
    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
        geminiApiKey
      )}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                {
                  inline_data: {
                    mime_type: mimeType || 'image/webp',
                    data: cleanBase64,
                  },
                },
              ],
            },
          ],
          generationConfig: {
            responseMimeType: 'application/json',
          },
        }),
      }
    );

    if (!geminiRes.ok) {
      const errorText = await geminiRes.text().catch(() => '');
      return res.status(502).json({
        error: 'Gemini API request failed',
        detail: errorText.slice(0, 300),
      });
    }

    const geminiJson = await geminiRes.json();
    const rawText = geminiJson?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const jsonMatch = rawText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return res.status(502).json({ error: 'Gemini returned non-JSON response' });
    }

    const parsed = JSON.parse(jsonMatch[0]);

    const result = {
      brand: String(parsed.brand || 'Otra').trim() || 'Otra',
      model: String(parsed.model || 'Modelo Urbano').trim() || 'Modelo Urbano',
      colorName: String(parsed.colorName || 'Combinado').trim() || 'Combinado',
      colorHex: /^#[0-9A-Fa-f]{6}$/.test(String(parsed.colorHex || '').trim())
        ? String(parsed.colorHex).trim().toUpperCase()
        : '#18181B',
      category: normalizeCategory(parsed.category),
      gender: normalizeGender(parsed.gender),
    };

    return res.status(200).json(result);
  } catch (err) {
    return res.status(500).json({
      error: 'Error analyzing shoe image',
      detail: err?.message || 'Unknown error',
    });
  }
}
