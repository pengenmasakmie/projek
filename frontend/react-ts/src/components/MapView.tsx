import { useEffect, useRef, useState } from "react";
import * as maplibregl from "maplibre-gl";
import maplibreWorkerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?url";
import type {
    LngLatBounds,
    Map as MapLibreMap,
    MapLayerMouseEvent,
} from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

import { getLayerProperties } from "../services/featureServices";
import type { WEBGIS as WebGISLayer } from "../types/geojson";

maplibregl.setWorkerUrl(maplibreWorkerUrl);

type LayerConfig = {
    id: WebGISLayer;
    label: string;
    color: string;
};

const LAYER_CONFIG: readonly LayerConfig[] = [
    { id: "area_terbuka", label: "Area Terbuka", color: "#22c55e" },
    { id: "bangunan", label: "Bangunan", color: "#ef4444" },
    { id: "jalan", label: "Jalan", color: "#f59e0b" },
    { id: "perairan", label: "Perairan", color: "#3b82f6" },
    {
        id: "perkebunan",
        label: "Perkebunan",
        color: "#16a34a",
    },
    {
        id: "pertanian_peternakan",
        label: "Pertanian dan Peternakan",
        color: "#84cc16",
    },
] as const;

const BASE_MAP_STYLE = {
    version: 8 as const,
    sources: {
        osm: {
            type: "raster" as const,
            tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
            tileSize: 256,
            attribution: "\u00a9 OpenStreetMap contributors",
        },
    },
    layers: [
        {
            id: "osm",
            type: "raster" as const,
            source: "osm",
        },
    ],
};

function getLayerIds(layer: WebGISLayer): string[] {
    return [
        `features-${layer}-line`,
        `features-${layer}-fill`,
    ];
}

function extendBounds(
    value: unknown,
    bounds: LngLatBounds,
): boolean {
    if (
        value !== null &&
        typeof value === "object" &&
        "coordinates" in value
    ) {
        return extendBounds(
            (value as { coordinates: unknown }).coordinates,
            bounds,
        );
    }

    if (!Array.isArray(value)) {
        return false;
    }

    if (
        value.length >= 2 &&
        typeof value[0] === "number" &&
        typeof value[1] === "number"
    ) {
        const [longitude, latitude] = value;
        if (
            Number.isFinite(longitude) &&
            Number.isFinite(latitude) &&
            longitude >= -180 &&
            longitude <= 180 &&
            latitude >= -90 &&
            latitude <= 90
        ) {
            bounds.extend([longitude, latitude]);
            return true;
        }
        return false;
    }

    let foundCoordinate = false;
    for (const item of value) {
        foundCoordinate = extendBounds(item, bounds) || foundCoordinate;
    }
    return foundCoordinate;
}

function addLayerGroup(
    map: MapLibreMap,
    layer: LayerConfig,
    collection: GeoJSON.FeatureCollection,
): boolean {
    const sourceId = `features-${layer.id}`;
    map.addSource(sourceId, {
        type: "geojson",
        data: collection,
    });

    map.addLayer({
        id: `features-${layer.id}-line`,
        type: "line",
        source: sourceId,
        paint: {
            "line-color": layer.color,
            "line-width": 3,
        },
    });

    map.addLayer({
        id: `features-${layer.id}-fill`,
        type: "fill",
        source: sourceId,
        paint: {
            "fill-color": layer.color,
            "fill-opacity": 0.45,
            "fill-outline-color": layer.color,
        },
    });

    return collection.features.length > 0;
}

function createPopupContent(
    properties: GeoJSON.GeoJsonProperties,
): HTMLElement {
    const container = document.createElement("div");
    container.className = "min-w-48 text-sm text-slate-700";

    const entries = Object.entries(properties ?? {});
    if (entries.length === 0) {
        container.textContent = "Tidak ada atribut";
        return container;
    }

    for (const [key, value] of entries) {
        const row = document.createElement("div");
        row.className = "flex gap-2 border-b border-slate-100 py-1 last:border-0";

        const label = document.createElement("strong");
        label.className = "text-slate-900";
        label.textContent = key;

        const data = document.createElement("span");
        data.textContent = value == null ? "-" : String(value);

        row.append(label, data);
        container.append(row);
    }

    return container;
}

export default function MapView() {
    const containerRef = useRef<HTMLDivElement>(null);
    const mapRef = useRef<MapLibreMap | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [empty, setEmpty] = useState(false);
    const [visibleLayers, setVisibleLayers] = useState<Set<WebGISLayer>>(
        () => new Set(LAYER_CONFIG.map(({ id }) => id)),
    );

    useEffect(() => {
        if (!containerRef.current) {
            return;
        }

        let cancelled = false;
        const map = new maplibregl.Map({
            container: containerRef.current,
            style: BASE_MAP_STYLE,
            center: [110, -7],
            zoom: 8,
            attributionControl: false,
        });
        mapRef.current = map;

        map.addControl(
            new maplibregl.NavigationControl({ visualizePitch: true }),
            "top-right",
        );
        map.addControl(
            new maplibregl.ScaleControl({ unit: "metric" }),
            "bottom-right",
        );

        const loadFeatures = async () => {
            setLoading(true);
            setError(null);
            setEmpty(false);

            const results = await Promise.allSettled(
                LAYER_CONFIG.map(async (layer) => ({
                    layer,
                    collection: await getLayerProperties(layer.id),
                })),
            );

            if (cancelled) {
                return;
            }

            const bounds = new maplibregl.LngLatBounds();
            let hasCoordinate = false;
            let loadedFeatureCount = 0;
            const failedLayers: string[] = [];

            for (const result of results) {
                if (result.status === "rejected") {
                    failedLayers.push(result.reason instanceof Error
                        ? result.reason.message
                        : "Gagal memuat layer");
                    continue;
                }

                const { layer, collection } = result.value;
                if (!addLayerGroup(map, layer, collection)) {
                    continue;
                }

                loadedFeatureCount += collection.features.length;
                for (const feature of collection.features) {
                    hasCoordinate =
                        extendBounds(feature.geometry, bounds) || hasCoordinate;
                }

                for (const layerId of getLayerIds(layer.id)) {
                    map.on("click", layerId, (event: MapLayerMouseEvent) => {
                        const feature = event.features?.[0];
                        if (!feature) {
                            return;
                        }

                        new maplibregl.Popup()
                            .setLngLat(event.lngLat)
                            .setDOMContent(
                                createPopupContent(feature.properties),
                            )
                            .addTo(map);
                    });
                }
            }

            if (hasCoordinate) {
                map.fitBounds(bounds, {
                    padding: 50,
                    maxZoom: 16,
                    duration: 700,
                });
            }

            setEmpty(loadedFeatureCount === 0);
            setError(
                failedLayers.length > 0
                    ? `Sebagian layer gagal dimuat: ${failedLayers.join("; ")}`
                    : null,
            );
            setLoading(false);
        };

        map.once("load", () => {
            void loadFeatures();
        });

        return () => {
            cancelled = true;
            map.remove();
            mapRef.current = null;
        };
    }, []);

    const toggleLayer = (layer: WebGISLayer) => {
        setVisibleLayers((current) => {
            const next = new Set(current);
            const visible = next.has(layer);
            if (visible) {
                next.delete(layer);
            } else {
                next.add(layer);
            }

            const visibility = visible ? "none" : "visible";
            for (const layerId of getLayerIds(layer)) {
                if (mapRef.current?.getLayer(layerId)) {
                    mapRef.current.setLayoutProperty(
                        layerId,
                        "visibility",
                        visibility,
                    );
                }
            }

            return next;
        });
    };

    return (
        <div className="relative h-[70vh] min-h-[520px] overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
            <div ref={containerRef} className="h-full w-full" />

            <div className="absolute left-3 top-3 z-10 rounded-lg bg-white/95 p-3 shadow-lg">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Layer
                </p>
                <div className="space-y-1">
                    {LAYER_CONFIG.map((layer) => (
                        <label
                            key={layer.id}
                            className="flex cursor-pointer items-center gap-2 text-sm text-slate-700"
                        >
                            <input
                                type="checkbox"
                                checked={visibleLayers.has(layer.id)}
                                onChange={() => toggleLayer(layer.id)}
                            />
                            <span
                                className="h-3 w-3 rounded-full"
                                style={{ backgroundColor: layer.color }}
                            />
                            {layer.label}
                        </label>
                    ))}
                </div>
            </div>

            {loading && (
                <div className="absolute inset-x-0 bottom-4 z-10 mx-auto w-fit rounded-lg bg-white/95 px-4 py-2 text-sm text-slate-700 shadow-lg">
                    Memuat data spasial...
                </div>
            )}

            {!loading && empty && (
                <div className="absolute inset-x-0 bottom-4 z-10 mx-auto w-fit rounded-lg bg-white/95 px-4 py-2 text-sm text-slate-700 shadow-lg">
                    Tidak ada data spasial untuk ditampilkan.
                </div>
            )}

            {error && (
                <div className="absolute inset-x-0 bottom-4 z-10 mx-auto max-w-[90%] rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700 shadow-lg">
                    {error}
                </div>
            )}
        </div>
    );
}
