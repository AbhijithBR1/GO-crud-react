const API_BASE = import.meta.env.VITE_API_URL || "https://go-crud-0s6z.onrender.com";

/**
 * Centralized fetch wrapper for the Book Management API.
 * Automatically attaches the Bearer token from localStorage if present.
 */
export async function fetchAPI(endpoint, options = {}) {
  const token = localStorage.getItem("token");

  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  // For 204 No Content (e.g. DELETE), return null
  if (res.status === 204) return null;

  // If the response is not OK, try to get the error text
  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(errorText || `Request failed with status ${res.status}`);
  }

  return res.json();
}

// ── Auth ──

export function register(username, password) {
  return fetchAPI("/register", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });
}

export function login(username, password) {
  return fetchAPI("/login", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });
}

// ── Books ──

export function getBooks() {
  return fetchAPI("/books");
}

export function getBook(id) {
  return fetchAPI(`/books/${id}`);
}

export function createBook(title, author) {
  return fetchAPI("/books", {
    method: "POST",
    body: JSON.stringify({ title, author }),
  });
}

export function updateBook(id, title, author) {
  return fetchAPI(`/books/${id}`, {
    method: "PUT",
    body: JSON.stringify({ title, author }),
  });
}

export function deleteBook(id) {
  return fetchAPI(`/books/${id}`, {
    method: "DELETE",
  });
}
