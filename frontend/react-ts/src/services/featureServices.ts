import type { FeatureCollection } from "geojson";

import { apiRequest } from "./api";
import { WEBGIS } from "../types/geojson";
import type { WEBGIS as WebGISLayer } from "../types/geojson";

function isFeatureCollection(value: unknown): value is FeatureCollection {
    if (!value || typeof value !== "object") {
        return false;
    }

    const data = value as Record<string, unknown>;

    return (
        data.type === "FeatureCollection" &&
        Array.isArray(data.features)
    );
}

export async function getLayerProperties(
    layer: WebGISLayer,
): Promise<FeatureCollection> {
    if (!WEBGIS.includes(layer)) {
        throw new Error(`Layer ${layer} tidak valid`);
    }

    const result = await apiRequest<unknown>(
        `/features/${encodeURIComponent(layer)}`,
    );
    const payload =
        result && typeof result === "object" && "data" in result
            ? (result as { data: unknown }).data
            : result;

    if (!isFeatureCollection(payload)) {
        throw new Error(
            `Respons ${layer} bukan GeoJSON feature collection yang valid`,
        );
    }

    return payload;
}
