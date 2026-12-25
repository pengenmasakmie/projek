import { apiRequest } from "./api";
import type { LayerResponse } from "../types/layer";


export async function getLayers(): Promise<LayerResponse> {
    return apiRequest<LayerResponse>('/layers');
}