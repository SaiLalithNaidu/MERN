const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

export async function getCategories() {
  const response = await fetch(`${API_BASE_URL}/api/categories/list`);

  if (!response.ok) {
    throw new Error("Failed to load products");
  }

  return response.json();
}

export async function getCategoryByFilename(filename) {
  const response = await fetch(`${API_BASE_URL}/api/categories/${filename}`);

  if (!response.ok) {
    throw new Error("Failed to load product");
  }

  return response.json();
}
