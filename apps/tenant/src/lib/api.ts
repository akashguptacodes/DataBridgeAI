const getApiUrl = () => {
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL;
  }
  if (typeof window !== 'undefined') {
    return `${window.location.protocol}//${window.location.hostname}:5000/api/v1`;
  }
  return 'http://localhost:5000/api/v1';
};
const API_URL = getApiUrl();

let isRefreshing = false;

function buildHeaders(extra?: HeadersInit): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (extra) {
    const entries = extra instanceof Headers ? Array.from(extra.entries()) : Object.entries(extra);
    for (const [k, v] of entries) {
      headers[k] = v as string;
    }
  }
  return headers;
}

export async function apiFetch(path: string, options: RequestInit = {}): Promise<Response> {
  const url = path.startsWith('http') ? path : `${API_URL}${path}`;

  const res = await fetch(url, {
    ...options,
    credentials: 'include',
    headers: buildHeaders(options.headers as HeadersInit),
  });

  if (res.status === 401 && !isRefreshing) {
    isRefreshing = true;
    const refreshRes = await fetch(`${API_URL}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
    });
    isRefreshing = false;

    if (refreshRes.ok) {
      return fetch(url, {
        ...options,
        credentials: 'include',
        headers: buildHeaders(options.headers as HeadersInit),
      });
    }

    if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/login') && !window.location.pathname.startsWith('/signup') && !window.location.pathname.startsWith('/admin/login')) {
      window.location.href = window.location.pathname.startsWith('/admin') ? '/admin/login' : '/login';
    }
  }

  return res;
}

export async function apiFetchFormData(path: string, options: RequestInit = {}): Promise<Response> {
  const url = path.startsWith('http') ? path : `${API_URL}${path}`;

  const headers: Record<string, string> = {};
  if (options.headers) {
    const extra = options.headers;
    const entries = extra instanceof Headers ? Array.from(extra.entries()) : Object.entries(extra);
    for (const [k, v] of entries) {
      if (k.toLowerCase() !== 'content-type') {
        headers[k] = v as string;
      }
    }
  }

  const res = await fetch(url, {
    ...options,
    credentials: 'include',
    headers,
  });

  if (res.status === 401 && !isRefreshing) {
    isRefreshing = true;
    const refreshRes = await fetch(`${API_URL}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
    });
    isRefreshing = false;

    if (refreshRes.ok) {
      return fetch(url, {
        ...options,
        credentials: 'include',
        headers,
      });
    }

    if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/login') && !window.location.pathname.startsWith('/signup') && !window.location.pathname.startsWith('/admin/login')) {
      window.location.href = window.location.pathname.startsWith('/admin') ? '/admin/login' : '/login';
    }
  }

  return res;
}
