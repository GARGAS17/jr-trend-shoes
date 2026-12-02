export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  const authHeader = req.headers.authorization || '';
  const token = authHeader.replace(/^Bearer\s+/i, '').trim();
  if (!token) {
    return res.status(401).json({ error: 'Sesión de administrador requerida' });
  }

  const supabaseUrl = (process.env.VITE_SUPABASE_URL || '').replace(/\/+$/, '');
  const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY;
  const geminiKey = process.env.GEMINI_API_KEY;

  if (!supabaseUrl || !supabaseAnonKey || !geminiKey) {
    return res.status(500).json({ error: 'Faltan variables de entorno en Vercel' });
  }

  const startedAt = Date.now();
  const hasTimeLeft = () => Date.now() - startedAt < 7500;
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  try {
    // 1. Validar sesión de administrador en Supabase
    const authCheck = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: {
        Authorization: `Bearer ${token}`,
        apikey: supabaseAnonKey,
      },
    });

    if (!authCheck.ok) {
      return res.status(401).json({ error: 'Token inválido o expirado' });
    }

    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const { imageBase64, mimeType = 'image/webp' } = body;
    if (!imageBase64) {
      return res.status(400).json({ error: 'Falta la imagen en base64' });
    }

    const cleanBase64 = String(imageBase64).replace(/^data:[^;]+;base64,/, '');

    const prompt = `Analiza esta foto de un zapato/tenis para una tienda online en Colombia.
Devuelve SOLO un JSON válido con estas claves exactas:
{
  "brand": "Marca principal (ej: Nike, Adidas, New Balance, Jordan, Puma, Lacoste, Reebok, Fila, Otra)",
  "model": "Nombre corto y comercial del modelo sin incluir el color (ej: Samba OG, Air Force 1, 9060, Campus 00s)",
  "colorName": "Nombre natural del color en español (ej: Blanco / Negro, Gris / Plata)",
  "colorHex": "Código hexadecimal aproximado del color dominante (ej: #111827)",
  "category": "Una de: Urbanos, Clásicos, Deportivos, Running",
  "gender": "Uno de: Hombre, Mujer, Unisex"
}`;

    const requestBody = JSON.stringify({
      contents: [
        {
          parts: [
            { text: prompt },
            { inline_data: { mime_type: mimeType, data: cleanBase64 } },
          ],
        },
      ],
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.2,
      },
    });

    const callModel = async (modelName) => {
      const normalized = modelName.startsWith('models/') ? modelName : `models/${modelName}`;
      const r = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/${normalized}:generateContent?key=${encodeURIComponent(
          geminiKey
        )}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: requestBody,
        }
      );
      const text = await r.text();
      return { ok: r.ok, status: r.status, text, model: normalized };
    };

    const RETRYABLE_STATUSES = new Set([404, 429, 500, 503]);
    const triedModels = new Set();

    // 2. Modelos candidatos (prioriza Lite por menor congestión en capa gratuita)
    const candidates = [
      process.env.GEMINI_MODEL,
      'gemini-flash-lite-latest',
      'gemini-2.5-flash-lite',
      'gemini-flash-latest',
      'gemini-3-flash-preview',
    ].filter(Boolean);

    let result = null;
    for (const model of candidates) {
      if (!hasTimeLeft()) break;
      const normalized = model.startsWith('models/') ? model : `models/${model}`;
      if (triedModels.has(normalized)) continue;
      triedModels.add(normalized);

      result = await callModel(normalized);
      if (result.ok) break;
      if (!RETRYABLE_STATUSES.has(result.status)) break;
    }

    // 3. Si los candidatos fallan por 404/429/503, probar otros modelos Flash habilitados
    if (!result?.ok && RETRYABLE_STATUSES.has(result?.status) && hasTimeLeft()) {
      const listRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(
          geminiKey
        )}`
      );
      if (listRes.ok) {
        const listData = await listRes.json();
        const availableFlash = (listData.models || []).filter((m) => {
          const name = (m.name || '').toLowerCase();
          const methods = m.supportedGenerationMethods || [];
          return (
            !triedModels.has(m.name) &&
            methods.includes('generateContent') &&
            name.includes('flash') &&
            !name.includes('tts') &&
            !name.includes('audio') &&
            !name.includes('image') &&
            !name.includes('embedding') &&
            !name.includes('live')
          );
        });

        for (const m of availableFlash.slice(0, 3)) {
          if (!hasTimeLeft()) break;
          triedModels.add(m.name);
          result = await callModel(m.name);
          if (result.ok) break;
        }
      }
    }

    // 4. Un reintento breve si hubo pico temporal de 503/429 y aún queda tiempo
    if (!result?.ok && (result?.status === 503 || result?.status === 429) && hasTimeLeft()) {
      await sleep(1200);
      result = await callModel('gemini-flash-lite-latest');
    }

    if (!result?.ok) {
      return res.status(502).json({
        error: 'Gemini API request failed',
        model: result?.model,
        detail: result?.text,
      });
    }

    const data = JSON.parse(result.text);
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      return res.status(502).json({ error: 'Gemini no devolvió contenido', detail: data });
    }

    const cleanJson = rawText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
    return res.status(200).json(JSON.parse(cleanJson));
  } catch (err) {
    return res.status(500).json({ error: 'Error analizando la imagen', detail: err.message });
  }
}
