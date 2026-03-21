function UsersTable({ users }) {
  if (users.length === 0) {
    return (
      <div className="panel empty-state">
        <h2>No users yet</h2>
        <p>Client and admin sign-ups will appear here.</p>
      </div>
    );
  }

  return (
    <div className="panel">
      <div className="section-heading">
        <h2>Registered users</h2>
        <p>Any client Google sign-in or sign-up is stored in the same users collection.</p>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Provider</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user._id}>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td>{user.role}</td>
                <td>{user.googleId ? "Google" : "Email"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default UsersTable;
