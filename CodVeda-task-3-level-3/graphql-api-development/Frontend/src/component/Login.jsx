import React, { useState } from "react";

import { useMutation } from "@apollo/client/react";

import { LOGIN } from "../graphql/operations";

function Login({ onLogin, onRegister }) {

  const [form, setForm] = useState({
    email: "",
    password: ""
  });

  const [login, { loading, error }] = useMutation(LOGIN);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await login({
        variables: {
          input: form
        }
      });

      onLogin();

    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="auth-container">

      <form className="auth-card" onSubmit={handleSubmit}>

        <h1>Welcome Back</h1>
        <p>Login to your account</p>

        <input
          type="email"
          placeholder="Email address"
          required
          value={form.email}
          onChange={(e) =>
            setForm({
              ...form,
              email: e.target.value
            })
          }
        />

        <input
          type="password"
          placeholder="Password"
          required
          value={form.password}
          onChange={(e) =>
            setForm({
              ...form,
              password: e.target.value
            })
          }
        />

        {error && (
          <p className="error">
            {error.message}
          </p>
        )}

        <button disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>

        <p>
          Don't have an account?
          <span onClick={onRegister}> Register</span>
        </p>

      </form>

    </div>
  );
}

export default Login;