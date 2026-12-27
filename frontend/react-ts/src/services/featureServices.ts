import type { FeatureCollection } from "geojson";

import { apiRequest } from "./api";
import { WEBGIS } from "../types/geojson";
import type { WEBGIS as WebGISLayer } from "../types/geojson";

const FEATURE_PAGE_LIMIT = 1000;

type FeatureApiResponse = {
    data: FeatureCollection;
    metadata: {
        totalPages: number;
    };
};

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

function isFeatureApiResponse(value: unknown): value is FeatureApiResponse {
    if (!value || typeof value !== "object") {
        return false;
    }

    const data = value as Record<string, unknown>;
    const metadata = data.metadata;

    return (
        isFeatureCollection(data.data) &&
        !!metadata &&
        typeof metadata === "object" &&
        Number.isInteger(
            (metadata as Record<string, unknown>).totalPages,
        )
    );
}

function getFeatureResponse(value: unknown): FeatureApiResponse {
    if (isFeatureApiResponse(value)) {
        return value;
    }

    throw new Error("Respons API fitur tidak memiliki format yang valid");
}

export async function getLayerProperties(
    layer: WebGISLayer,
): Promise<FeatureCollection> {
    if (!WEBGIS.includes(layer)) {
        throw new Error(`Layer ${layer} tidak valid`);
    }

    const requestPage = async (page: number): Promise<FeatureApiResponse> => {
        const result = await apiRequest<unknown>(
            `/features/${encodeURIComponent(layer)}?page=${page}&limit=${FEATURE_PAGE_LIMIT}`,
        );

        return getFeatureResponse(result);
    };

    const firstPage = await requestPage(1);
    const totalPages = firstPage.metadata.totalPages;
    const features = [...firstPage.data.features];

    for (let page = 2; page <= totalPages; page += 1) {
        const nextPage = await requestPage(page);
        features.push(...nextPage.data.features);
    }

    return {
        ...firstPage.data,
        features,
    };
}
