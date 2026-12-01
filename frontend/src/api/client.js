
const BASE = (
    import.meta.env.VITE_API_BASE_URL || "http://localhost:8081"
).replace(/\/+$/, "");

export class ApiError extends Error {
    constructor(message, status, data) {
        super(message);
        this.name = "ApiError";
        this.status = status;
        this.data = data;
    }
}

function messageFrom(data, response) {
    if (!data) {
        return `${response.status} ${response.statusText || "Request failed."}`;
    }

    if (typeof data === "string") {
        return data;
    }

    if (typeof data.message === "string") {
        return data.message;
    }

    if (typeof data.error === "string") {
        return data.error;
    }

    return `${response.status} ${response.statusText}`;
}

export async function request(path, { method = "GET", body, token } = {}) {
    const headers = {
        Accept: "application/json",
    };

    if (body !== undefined) {
        headers["Content-Type"] = "application/json";
    }

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const url = `${BASE}${path.startsWith("/") ? path : `/${path}`}`;

    let response;

    try {
        response = await fetch(url, {
            method,
            headers,
            body: body !== undefined ? JSON.stringify(body) : undefined,
        });
    } catch (error) {
        console.error("API request failed:", url, error);

        throw new ApiError(
            `Network error while contacting ${url}. Check CORS and API Gateway.`,
            0,
            null
        );
    }

    const text = await response.text();

    let data = text;

    try {
        data = text ? JSON.parse(text) : null;
    } catch {
        // Response is not JSON.
    }

    if (!response.ok) {
        throw new ApiError(
            messageFrom(data, response),
            response.status,
            data
        );
    }

    return data;
}
