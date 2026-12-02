import React, { useState } from "react";
import { gql } from "@apollo/client";

import {  useMutation } from "@apollo/client/react";

import { REGISTER } from "../graphql/operations";

function Register({ onRegister, onLogin }) {

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: ""
  });

  const [register, { loading, error }] =
    useMutation(REGISTER);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await register({
        variables: {
          input: form
        }
      });

      onRegister();

    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="auth-container">

      <form className="auth-card" onSubmit={handleSubmit}>

        <h1>Create Account</h1>

        <input
          placeholder="Full name"
          required
          value={form.name}
          onChange={e =>
            setForm({...form, name:e.target.value})
          }
        />

        <input
          type="email"
          placeholder="Email"
          required
          value={form.email}
          onChange={e =>
            setForm({...form, email:e.target.value})
          }
        />

        <input
          type="password"
          placeholder="Password (minimum 8 characters)"
          minLength={8}
          required
          value={form.password}
          onChange={e =>
            setForm({...form, password:e.target.value})
          }
        />

        {error && <p className="error">{error.message}</p>}

        <button disabled={loading}>
          {loading ? "Creating..." : "Register"}
        </button>

        <p>
          Already have an account?
          <span onClick={onLogin}> Login</span>
        </p>

      </form>

    </div>
  );
}

export default Register;