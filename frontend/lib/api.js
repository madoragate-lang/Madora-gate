const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

function readToken() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('madora_token');
}

function writeToken(token) {
  if (typeof window === 'undefined') return;
  if (token) {
    localStorage.setItem('madora_token', token);
  } else {
    localStorage.removeItem('madora_token');
  }
}

async function apiRequest(path, options = {}) {
  const token = readToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  if (token) {
    headers.Authorization = Bearer ;
  }
  const response = await fetch(${API_BASE}, {
    ...options,
    headers,
  });
  const json = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(json.message || 'Request failed');
  }
  return json;
}

async function multipartRequest(path, formData, extraOptions = {}) {
  const token = readToken();
  const headers = {
    ...(token ? { Authorization: Bearer  } : {}),
    ...(extraOptions.headers || {}),
  };
  const response = await fetch(${API_BASE}, {
    method: 'POST',
    body: formData,
    ...extraOptions,
    headers,
  });
  const json = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(json.message || 'Request failed');
  }
  return json;
}

export { apiRequest, readToken, writeToken, multipartRequest };
