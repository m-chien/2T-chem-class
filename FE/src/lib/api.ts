const DEVICE_ID_STORAGE_KEY = "2tchem_device_fingerprint_v1";

/**
 * Tạo và giữ ổn định mã định danh thiết bị (Device Binding tối đa 2 thiết bị).
 */
export function getOrCreateDeviceId(): string {
  if (typeof window === "undefined") return "ssr-device";
  try {
    const existing = localStorage.getItem(DEVICE_ID_STORAGE_KEY);
    if (existing && existing.length >= 8) return existing;
    const generated =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? `dev_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`
        : `dev_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(DEVICE_ID_STORAGE_KEY, generated);
    return generated;
  } catch {
    return `dev_fallback_${Date.now().toString(36)}`;
  }
}

export class ApiError extends Error {
  status: number;
  code?: string;
  data?: unknown;

  constructor(message: string, status: number, code?: string, data?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.data = data;
  }
}

/**
 * Helper gọi Backend API đi qua Next.js /api/* rewrite proxy (Same-origin -> HttpOnly Cookie 100% tương thích iOS/Safari).
 */
export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const headers = new Headers(options.headers);
  if (!(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(path, {
    ...options,
    headers,
    credentials: "include",
  });

  const contentType = res.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");
  const body = isJson ? await res.json().catch(() => null) : null;

  if (!res.ok) {
    throw new ApiError(
      body?.message || `Yêu cầu thất bại (${res.status})`,
      res.status,
      body?.code,
      body,
    );
  }

  return body as T;
}

/**
 * Upload ảnh poster / avatar / banner hoặc file PDF trực tiếp lên BE (/api/admin/upload).
 */
export async function uploadAdminMedia(file: File): Promise<{
  url: string;
  filename: string;
  originalName: string;
  size: number;
}> {
  const formData = new FormData();
  formData.append("file", file);

  return apiFetch("/api/admin/upload", {
    method: "POST",
    body: formData,
  });
}
