import React from "react";
import ReactDOM from "react-dom/client";

import { ApolloProvider } from "@apollo/client/react";
import client from "./graphql/client";

import App from "./App";
import "./App.css"

const root = ReactDOM.createRoot(
  document.getElementById("root")
);

root.render(
  <React.StrictMode>
    <ApolloProvider client={client}>
      <App />
    </ApolloProvider>
  </React.StrictMode>
);