const BASE = import.meta.env.VITE_API_BASE_URL;

export async function apiRequest<T>(endpoint:string): Promise<T> {
    const response = await fetch(
        `${BASE}${endpoint}`
    );
    
    if (!response.ok) {
        throw new Error(`API ERROR:${response.status}`);
        
    };

    return response.json() as Promise<T>
}


