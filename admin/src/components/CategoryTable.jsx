function CategoryTable({ categories, onDelete, isDeleting }) {
  if (categories.length === 0) {
    return (
      <div className="panel empty-state">
        <h2>No categories yet</h2>
        <p>Create your first category from the form.</p>
      </div>
    );
  }

  return (
    <div className="panel">
      <div className="section-heading">
        <h2>Category Records</h2>
        <p>Data comes from the backend category endpoints.</p>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Category</th>
              <th>Price</th>
              <th>Rating</th>
              <th>Details</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((item) => (
              <tr key={item.id}>
                <td>
                  <strong>{item.category}</strong>
                  <p>{item.description}</p>
                </td>
                <td>Rs. {item.price}</td>
                <td>{item.rating}</td>
                <td>{item.productDetails.join(", ")}</td>
                <td>
                  <button
                    className="button-secondary"
                    onClick={() => onDelete(item.id)}
                    disabled={isDeleting}
                    type="button"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default CategoryTable;
