export interface Layer{
    name: string;
    total: number;
}

export interface LayerResponse{
    success: boolean;
    message: string;
    total_layers: number;
    data: Layer[];
}

