import type { FeatureCollection } from 'geojson';

export type GeoJSONCollection = FeatureCollection;

export const WEBGIS = [
    'area terbuka',
    'permukiman',
    'perkebunan',
    'perairan',
    'pertanian dan peternakan',
] as const;

export type WEBGIS = (typeof WEBGIS)[number];