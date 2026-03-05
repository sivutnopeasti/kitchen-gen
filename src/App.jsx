import { useState, useEffect } from 'react';
import ChatPanel from './components/ChatPanel';
import KitchenViewer from './components/KitchenViewer';
import { generateKitchenLayout } from './lib/claude';
import { downloadBlenderScript } from './lib/blenderExport';
import './App.css';

export default function App() {
  const [catalog, setCatalog] = useState(null);
  const [layout, setLayout] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch(import.meta.env.BASE_URL + 'catalog.json')
      .then((r) => r.json())
      .then(setCatalog)
      .catch(() => setError('Katalogin lataus epäonnistui'));
  }, []);

  const handleGenerate = async (prompt) => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await generateKitchenLayout(prompt, catalog);
      setLayout(result);
    } catch (e) {
      setError(e.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="app">
      <div className="sidebar">
        <ChatPanel onGenerate={handleGenerate} isLoading={isLoading} />
        {error && <div className="error">{error}</div>}
        {layout && (
          <div className="export-section">
            <h3>Vie mallinnos</h3>
            <button className="export-btn" onClick={() => downloadBlenderScript(layout)}>
              Lataa Blender-skripti (.py)
            </button>
            <p className="export-note">
              Avaa Blender → Scripting-välilehti → Avaa tiedosto → Run Script
            </p>
          </div>
        )}
      </div>
      <div className="viewer">
        {catalog ? (
          <KitchenViewer layout={layout} catalog={catalog} />
        ) : (
          <div className="loading-catalog">Ladataan katalogi...</div>
        )}
      </div>
    </div>
  );
}
