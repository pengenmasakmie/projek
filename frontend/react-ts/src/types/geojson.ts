import type { FeatureCollection } from "geojson";

export type GeoJSONCollection = FeatureCollection;

export const WEBGIS = [
    "area_terbuka",
    "bangunan",
    "jalan",
    "perairan",
    "pertanian_peternakan",
] as const;

export type WEBGIS = (typeof WEBGIS)[number];