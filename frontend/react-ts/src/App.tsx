import { useEffect, useState } from "react";
import { getLayers } from './services/layerServices';
import type { LayerResponse } from './types/layer';

function App() {
  const [layers, setLayers] = useState<LayerResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchLayer() {
      try{
        const result = await getLayers();
        setLayers(result);
      } catch (err){
        setError(
          err instanceof Error ? err.message : 'Error'
        );
      } finally{
        setLoading(false);
      }
    }
    fetchLayer();
  }, []);
  if (loading){
    return <div className="p-6">Mennghubungkan ke Backend...</div>
  }
  if (error){
    return <div className="p-6 text-red-600">{error}</div>
  }

  return (
    <main className="min-h-screen bg-slate-100 p-0"> 
    <h1 className="mb-4 text-3xl font-bold">Bangetayu Wetan WebGIS</h1>
    <p className="mb-6 text-slate-600">
      Frontend berhasil mengambil data dari API
    </p>
    <div className="rounded-xl bg-white p-6 shadow">
        <h2 className="mb-4 text-xl font-semibold">
          Daftar Layer
        </h2>

        <pre className="overflow-auto text-sm">
          {JSON.stringify(layers, null, 2)}
        </pre>
      </div>
      </main>
  )
}

export default App;