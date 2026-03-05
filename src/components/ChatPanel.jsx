import { useState } from 'react';

export default function ChatPanel({ onGenerate, isLoading }) {
  const [prompt, setPrompt] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    onGenerate(prompt);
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

      <form onSubmit={handleSubmit} className="prompt-form">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Esim: L-muotoinen keittiö 3000x2500mm, valkoiset kaapit, tamminen työtaso..."
          rows={4}
          className="prompt-input"
        />
        <button type="submit" disabled={isLoading || !prompt.trim()} className="generate-btn">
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
