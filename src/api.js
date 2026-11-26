async function request(path, options) {
  const response = await fetch(path, {
    ...options,
    headers: {
      ...(options?.body ? { 'content-type': 'application/json' } : {}),
      ...options?.headers
    }
  });
  const data = await response.json();
  if (!response.ok) {
    const error = new Error(data.message || 'The request could not be completed.');
    error.status = response.status;
    error.code = data.error;
    throw error;
  }
  return data;
}

export const api = {
  sessions: () => request('/sessions'),
  session: (id) => request(`/sessions/${encodeURIComponent(id)}`),
  bookings: () => request('/bookings'),
  createBooking: (sessionId, alias) => request('/bookings', {
    method: 'POST',
    body: JSON.stringify({ sessionId, alias })
  }),
  cancelBooking: (id) => request(`/bookings/${encodeURIComponent(id)}`, { method: 'DELETE' })
};
