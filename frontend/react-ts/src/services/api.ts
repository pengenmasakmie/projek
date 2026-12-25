const BASE = import.meta.env.VITE_API_BASE_URL;

export async function apiRequest<T>(endpoint:string): Promise<T> {
    if (!BASE) {
        throw new Error('VITE_API_BASE_URL belum dikonfigurasi');
    }

    const response = await fetch(
        `${BASE}${endpoint}`
    );
    
    if (!response.ok) {
        throw new Error(`API ERROR:${response.status}`);
        
    };

    const contentType = response.headers.get('content-type');
    if (!contentType?.includes('application/json')) {
        throw new Error(
            `API tidak mengembalikan JSON (${response.status} ${response.statusText})`
        );
    }

    return response.json() as Promise<T>
}


