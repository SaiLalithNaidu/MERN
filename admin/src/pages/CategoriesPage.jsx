import { useEffect, useState } from "react";
import { createCategory, deleteCategory, getCategories } from "../api/categories";
import CategoryForm from "../components/CategoryForm";
import CategoryTable from "../components/CategoryTable";

function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  const loadCategories = async () => {
    const data = await getCategories();
    setCategories(data.categories || []);
  };

  useEffect(() => {
    loadCategories().catch((error) => {
      setStatusMessage(error.message);
    });
  }, []);

  const handleCreate = async (formData) => {
    setIsSubmitting(true);
    setStatusMessage("");

    try {
      await createCategory(formData);
      await loadCategories();
      setStatusMessage("Category created successfully.");
    } catch (error) {
      setStatusMessage(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    setIsDeleting(true);
    setStatusMessage("");

    try {
      await deleteCategory(id);
      await loadCategories();
      setStatusMessage("Category deleted successfully.");
    } catch (error) {
      setStatusMessage(error.message);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <section className="stack-lg">
      <div className="hero compact">
        <p className="eyebrow">Categories</p>
        <h2>Create and review category records</h2>
        <p>Connected to the backend category API.</p>
      </div>

      {statusMessage ? <div className="notice">{statusMessage}</div> : null}

      <div className="grid-two">
        <CategoryForm onSubmit={handleCreate} isSubmitting={isSubmitting} />
        <CategoryTable
          categories={categories}
          onDelete={handleDelete}
          isDeleting={isDeleting}
        />
      </div>
    </section>
  );
}

export default CategoriesPage;
