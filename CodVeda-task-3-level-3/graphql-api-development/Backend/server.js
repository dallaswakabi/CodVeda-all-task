require("dotenv").config();
const express = require("express");
const http = require("http");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const mongoose = require("mongoose");
const { ApolloServer } = require("@apollo/server");
const { expressMiddleware } = require("@apollo/server/express4");
const { typeDefs } = require("./graphql/typeDefs");
const { resolvers } = require("./graphql/resolvers");
const { buildContext } = require("./graphql/context");

async function start() {
  if (!process.env.MONGODB_URI || !process.env.JWT_SECRET) {
    throw new Error("MONGODB_URI and JWT_SECRET must be set in .env");
  }

  await mongoose.connect(process.env.MONGODB_URI);
  console.log("MongoDB connected");

  const app = express();
  const httpServer = http.createServer(app);
  app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true
  }));
  app.use(cookieParser());

  const apollo = new ApolloServer({
    typeDefs,
    resolvers,
    formatError(formattedError) {
      // Avoid exposing internal stack traces in production.
      if (process.env.NODE_ENV === "production") {
        return { message: formattedError.message, extensions: { code: formattedError.extensions?.code } };
      }
      return formattedError;
    }
  });

  await apollo.start();
  app.use("/graphql", express.json(), expressMiddleware(apollo, {
    context: async ({ req, res }) => buildContext({ req, res })
  }));

  const port = process.env.PORT || 5000;
  httpServer.listen(port, () => console.log(`GraphQL API ready at http://localhost:${port}/graphql`));
}

start().catch(err => {
  console.error("Server startup failed:", err);
  process.exit(1);
});