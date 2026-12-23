const API_BASE_URL = "/api";
const COURSES_URL = `${API_BASE_URL}/courses`;

async function request(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers
    }
  });

  if (!response.ok) {
    let message = `Yêu cầu thất bại (${response.status})`;
    try {
      const error = await response.json();
      message = error.message || message;
    } catch {
      // Keep the HTTP status message when the server does not return JSON.
    }
    throw new Error(message);
  }

  if (response.status === 204) return null;
  return response.json();
}

export const courseApi = {
  list: () => request(COURSES_URL),
  create: (course) =>
    request(COURSES_URL, { method: "POST", body: JSON.stringify(course) }),
  update: (id, course) =>
    request(`${COURSES_URL}/${id}`, { method: "PUT", body: JSON.stringify(course) }),
  remove: (id) => request(`${COURSES_URL}/${id}`, { method: "DELETE" })
};
