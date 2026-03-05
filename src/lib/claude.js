const SYSTEM_PROMPT = `Olet keittiösuunnitteluassistentti. Käyttäjä kuvailee haluamansa keittiön ja sinun tehtävänäsi on suunnitella se käyttäen annettua kaapistokatalogista.

Palauta AINA pelkkä JSON-objekti (ei selityksiä, ei markdown-koodiblokia), jossa on seuraava rakenne:
{
  "huone": {
    "leveys": <numero mm>,
    "syvyys": <numero mm>
  },
  "kaapit": [
    {
      "id": "<katalogin tuote-id>",
      "nimi": "<nimi>",
      "x": <sijainti mm, vasemmalta>,
      "y": <sijainti mm, takaseinältä>,
      "z": <korkeus lattiasta mm>,
      "rotaatio": <0, 90, 180 tai 270 astetta>,
      "tyyppi": <"alakaappi" | "ylakaappi" | "korkea_kaappi" | "kodinkone">
    }
  ],
  "tyotaso": {
    "vari": "<hex-väri, esim #D4A96A tammelle, #FFFFFF valkoiselle>",
    "materiaali": "<kuvaus>"
  },
  "kaapisto_vari": "<hex-väri kaapeille>"
}

Käytä vain katalogissa olevia tuote-idejä. Mittayksiköt ovat millimetrejä.`;

const API_KEY = import.meta.env.VITE_ANTHROPIC_API_KEY;

export async function generateKitchenLayout(userPrompt, catalog) {
  if (!API_KEY) throw new Error("VITE_ANTHROPIC_API_KEY ei ole asetettu buildissa");
  const catalogText = JSON.stringify(catalog, null, 2);

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': API_KEY,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-6',
      max_tokens: 2000,
      system: SYSTEM_PROMPT + '\n\nKäytettävä katalogi:\n' + catalogText,
      messages: [{ role: 'user', content: userPrompt }],
    }),
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error?.message || 'API-virhe');
  }

  const data = await response.json();
  const text = data.content[0].text.trim();

  try {
    return JSON.parse(text);
  } catch {
    // Try to extract JSON from response if it contains extra text
    const match = text.match(/\{[\s\S]*\}/);
    if (match) return JSON.parse(match[0]);
    throw new Error('Claude ei palauttanut kelvollista JSON:ia');
  }
}
