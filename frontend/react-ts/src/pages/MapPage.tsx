import MapView from "../components/MapView";

export default function MapPage() {
    return (
        <div>
            <h1 className="text-2xl font-bold text-slate-800">
                Peta Interaktif
            </h1>
            <p className="mt-2 text-slate-500">
                Visualisasi lima layer spasial dalam format WGS 84 (EPSG:4326).
            </p>
            <div className="mt-6">
                <MapView />
            </div>
        </div>
    );
}