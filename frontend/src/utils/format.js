
export function money(value) {
    const amount = Number(value) || 0;

    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2,
    }).format(amount);
}

export function formatPrice(value) {
    return money(value);
}

export function titleCase(value) {
    if (!value) return "";

    return String(value)
        .replace(/([a-z])([A-Z])/g, "$1 $2")
        .replace(/[_-]+/g, " ")
        .toLowerCase()
        .replace(/\b\w/g, (char) => char.toUpperCase());
}

export function formatDate(value) {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "—";

    return new Intl.DateTimeFormat("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    }).format(date);
}

export function formatDay(value) {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "—";

    return new Intl.DateTimeFormat("en-IN", {
        weekday: "long",
        day: "2-digit",
        month: "short",
        year: "numeric",
    }).format(date);
}

export function formatStatus(value) {
    return titleCase(value);
}

export function getStatusClass(status) {
    const normalized = String(status || "").toLowerCase();

    if (["delivered", "paid", "completed", "success"].includes(normalized)) {
        return "bg-green-100 text-green-700";
    }

    if (["cancelled", "failed", "rejected"].includes(normalized)) {
        return "bg-red-100 text-red-700";
    }

    if (["pending", "processing", "shipped"].includes(normalized)) {
        return "bg-yellow-100 text-yellow-700";
    }

    return "bg-slate-100 text-slate-700";
}

export function getImageUrl(imageUrl) {
    if (!imageUrl) return "";

    if (
        imageUrl.startsWith("http://") ||
        imageUrl.startsWith("https://") ||
        imageUrl.startsWith("data:")
    ) {
        return imageUrl;
    }

    return imageUrl.startsWith("/") ? imageUrl : `/${imageUrl}`;
}
