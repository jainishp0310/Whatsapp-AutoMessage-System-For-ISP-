const API_BASE = "http://127.0.0.1:8000/api";

const request = async (url, options = {}) => {
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  const response = await fetch(`${API_BASE}${url}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let errorMsg = `${response.status} ${response.statusText}`;
    try {
      const errData = await response.json();
      if (errData.error) errorMsg = errData.error;
    } catch(e) {}
    throw new Error(errorMsg);
  }

  if (response.status === 204) return null;
  return response.json();
};

export const getContacts = () => request('/contacts/');

export const addContact = (data) => request('/contacts/', {
  method: 'POST',
  body: JSON.stringify(data),
});

export const deleteContact = (id) => request(`/contacts/${id}/`, {
  method: 'DELETE',
});

export const updateContact = (id, data) => request(`/contacts/${id}/`, {
  method: 'PATCH',
  body: JSON.stringify(data),
});

export const getGroups = () => request('/groups/');

export const addGroup = (data) => request('/groups/', {
  method: 'POST',
  body: JSON.stringify(data),
});

export const getTemplates = () => request('/templates/');

export const addTemplate = (data) => request('/templates/', {
  method: 'POST',
  body: JSON.stringify(data),
});

export const getCampaigns = () => request('/campaigns/');

export const addCampaign = (data) => request('/campaigns/', {
  method: 'POST',
  body: JSON.stringify(data),
});

export const getSettings = () => request('/settings/');

export const updateSettings = (id, data) => request(`/settings/${id}/`, {
  method: 'PUT',
  body: JSON.stringify(data),
});

export const sendMessageToContact = (contactId, data) => request(`/contacts/${contactId}/send_message/`, {
  method: 'POST',
  body: JSON.stringify(data),
});

export const sendMessage = (data) => request('/messages/send/', {
  method: 'POST',
  body: JSON.stringify(data),
});