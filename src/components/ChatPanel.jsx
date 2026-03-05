import { useState } from 'react';

export default function ChatPanel({ onGenerate, isLoading }) {
  const [prompt, setPrompt] = useState('');
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('claude_api_key') || '');

  const handleApiKeyChange = (e) => {
    setApiKey(e.target.value);
    localStorage.setItem('claude_api_key', e.target.value);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!prompt.trim() || !apiKey.trim()) return;
    onGenerate(prompt, apiKey);
  };

  const examples = [
    'L-muotoinen keittiö 3000x2500mm, valkoiset kaapit, tamminen työtaso, allaskaappi vasemmalle',
    'Suora keittiö 4000mm leveä, harmaat kaapit, jääkaappikomero oikeaan päähän',
    'U-muotoinen keittiö 3000x3000mm, valkoiset kaapit, allaskaappi ikkunan alle',
  ];

  return (
    <div className="chat-panel">
      <h2>Kitchen Gen</h2>
      <p className="subtitle">Kuvaile keittiösi, Claude suunnittelee sen</p>

      <div className="api-key-section">
        <label>Claude API-avain</label>
        <input
          type="password"
          value={apiKey}
          onChange={handleApiKeyChange}
          placeholder="sk-ant-..."
          className="api-key-input"
        />
        <span className="api-key-note">Tallennetaan selaimeen (ei lähetetä palvelimelle)</span>
      </div>

      <form onSubmit={handleSubmit} className="prompt-form">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Esim: L-muotoinen keittiö 3000x2500mm, valkoiset kaapit, tamminen työtaso..."
          rows={4}
          className="prompt-input"
        />
        <button type="submit" disabled={isLoading || !prompt.trim() || !apiKey.trim()} className="generate-btn">
          {isLoading ? 'Suunnitellaan...' : 'Suunnittele keittiö'}
        </button>
      </form>

      <div className="examples">
        <p>Esimerkkejä:</p>
        {examples.map((ex, i) => (
          <button key={i} className="example-btn" onClick={() => setPrompt(ex)}>
            {ex}
          </button>
        ))}
      </div>
    </div>
  );
}
