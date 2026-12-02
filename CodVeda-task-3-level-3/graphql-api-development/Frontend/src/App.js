import React, { useState } from "react";
import { gql } from "@apollo/client";


import {
  useMutation,
  useQuery,
  useApolloClient
} from "@apollo/client/react";

import Login from "./component/Login";
import Register from "./component/Register";
import Products from "./component/Products";
import Users from "./component/Users";

import {
  ME,
  LOGOUT
} from "./graphql/operations";

function App() {

  const [page, setPage] = useState("products");
  const [authPage, setAuthPage] = useState("login");

  const client = useApolloClient();

  const { data, loading, refetch } = useQuery(ME, {
    fetchPolicy: "network-only"
  });

  const [logout] = useMutation(LOGOUT);

  const user = data?.me;

  const refreshUser = async () => {
    await client.clearStore();
    await refetch();
  };

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      await client.clearStore();
      await refetch();
    }
  };

  if (loading) return <h2>Loading...</h2>;

  if (!user) {
    return authPage === "login" ? (
      <Login
        onLogin={refreshUser}
        onRegister={() => setAuthPage("register")}
      />
    ) : (
      <Register
        onRegister={refreshUser}
        onLogin={() => setAuthPage("login")}
      />
    );
  }

  return (
    <div className="dashboard">

      <aside className="sidebar">

        <h2>GraphDesk</h2>

        <button onClick={() => setPage("products")}>
          Products
        </button>

        {user.role === "ADMIN" && (
          <button onClick={() => setPage("users")}>
            Users
          </button>
        )}

        <div className="sidebar-user">
          <strong>{user.name}</strong>
          <small>{user.role}</small>
        </div>

        <button onClick={handleLogout}>
          Logout
        </button>

      </aside>

      <main className="main-content">

        <header>
          <h1>{page === "products" ? "Products" : "Users"}</h1>
          <span>{user.email}</span>
        </header>

        {page === "products" && <Products />}

        {page === "users" && user.role === "ADMIN" && <Users />}

      </main>

    </div>
  );
}

export default App;