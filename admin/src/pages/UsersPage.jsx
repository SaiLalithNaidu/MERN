import { useEffect, useState } from "react";
import { getUsers } from "../api/categories";
import { useAuth } from "../context/AuthContext";
import UsersTable from "../components/UsersTable";

function UsersPage() {
  const { token } = useAuth();
  const [users, setUsers] = useState([]);
  const [statusMessage, setStatusMessage] = useState("");

  useEffect(() => {
    getUsers(token)
      .then((data) => {
        setUsers(data.users || []);
      })
      .catch((error) => {
        setStatusMessage(error.message);
      });
  }, [token]);

  return (
    <section className="stack-lg">
      <div className="hero compact">
        <p className="eyebrow">Users</p>
        <h2>Monitor client and admin accounts</h2>
        <p>New Google sign-ins from the client app will appear here automatically.</p>
      </div>

      {statusMessage ? <div className="notice">{statusMessage}</div> : null}

      <UsersTable users={users} />
    </section>
  );
}

export default UsersPage;
