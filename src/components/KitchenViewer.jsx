import { useEffect, useRef } from 'react';
import { initScene, renderKitchen } from '../lib/kitchenRenderer';

export default function KitchenViewer({ layout, catalog }) {
  const canvasRef = useRef(null);
  const sceneRef = useRef(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    sceneRef.current = initScene(canvasRef.current);
    return () => sceneRef.current?.dispose();
  }, []);

  useEffect(() => {
    if (!sceneRef.current || !catalog) return;
    renderKitchen(sceneRef.current.scene, layout, catalog);
  }, [layout, catalog]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: '100%', height: '100%', display: 'block' }}
    />
  );
}
