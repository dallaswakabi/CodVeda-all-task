import React from "react";
import { gql } from "@apollo/client";

import {
  useMutation,
  useQuery
} from "@apollo/client/react";

import {
  GET_USERS,
  UPDATE_USER,
  DELETE_USER
} from "../graphql/operations";

function Users() {

  const { data, loading, error, refetch } = useQuery(
    GET_USERS,
    {
      variables: {
        page: 1,
        limit: 50
      }
    }
  );

  const [updateUser] = useMutation(UPDATE_USER);
  const [deleteUser] = useMutation(DELETE_USER);

  const changeRole = async (id, role) => {
    try {
      await updateUser({
        variables: { id, role }
      });

      await refetch();

    } catch (err) {
      alert(err.message);
    }
  };

  const removeUser = async (id) => {

    if (!window.confirm("Delete this user?")) return;

    try {
      await deleteUser({
        variables: { id }
      });

      await refetch();

    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <p>Loading users...</p>;

  if (error) return <p className="error">{error.message}</p>;

  return (
    <div>

      <h2>User Management</h2>

      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>

          {data?.users.map(user => (

            <tr key={user.id}>

              <td>{user.name}</td>

              <td>{user.email}</td>

              <td>
                <select
                  value={user.role}
                  onChange={e =>
                    changeRole(user.id, e.target.value)
                  }
                >
                  <option value="user">User</option>
                  <option value="user">Admin</option>
                </select>
              </td>

              <td>
                <button
                  className="delete"
                  onClick={() => removeUser(user.id)}
                >
                  Delete
                </button>
              </td>

            </tr>

          ))}

        </tbody>
      </table>

    </div>
  );
}

export default Users;