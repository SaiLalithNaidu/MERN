const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

export async function getCategories() {
  const response = await fetch(`${API_BASE_URL}/api/categories/list`);

  if (!response.ok) {
    throw new Error("Failed to load categories");
  }

  return response.json();
}

export async function createCategory(formData) {
  const response = await fetch(`${API_BASE_URL}/api/categories/upload`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || "Failed to create category");
  }

  return response.json();
}

export async function deleteCategory(identifier) {
  const response = await fetch(`${API_BASE_URL}/api/categories/${identifier}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || "Failed to delete category");
  }

  return response.json();
}

export async function getUsers(token) {
  const response = await fetch(`${API_BASE_URL}/api/user/list`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    credentials: "include",
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Failed to load users");
  }

  return data;
}
