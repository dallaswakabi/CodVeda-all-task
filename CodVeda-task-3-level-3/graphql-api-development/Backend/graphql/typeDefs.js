const { gql } = require("graphql-tag");

const typeDefs = gql`
  enum Role { user admin }

  type User {
    id: ID!
    name: String!
    email: String!
    role: Role!
    createdAt: String!
  }

  type Product {
    id: ID!
    name: String!
    description: String!
    price: Float!
    stock: Int!
    createdBy: User!
    createdAt: String!
    updatedAt: String!
  }

  type AuthPayload {
    user: User!
    message: String!
  }

  type ProductPage {
    items: [Product!]!
    total: Int!
    page: Int!
    pages: Int!
  }

  input RegisterInput {
    name: String!
    email: String!
    password: String!
  }

  input LoginInput {
    email: String!
    password: String!
  }

  input ProductInput {
    name: String!
    description: String
    price: Float!
    stock: Int!
  }

  input ProductUpdateInput {
    name: String
    description: String
    price: Float
    stock: Int
  }

  type Query {
    me: User
    users(page: Int = 1, limit: Int = 10): [User!]!
    products(search: String, page: Int = 1, limit: Int = 10): ProductPage!
    product(id: ID!): Product
  }

  type Mutation {
    register(input: RegisterInput!): AuthPayload!
    login(input: LoginInput!): AuthPayload!
    logout: Boolean!
    createProduct(input: ProductInput!): Product!
    updateProduct(id: ID!, input: ProductUpdateInput!): Product!
    deleteProduct(id: ID!): Boolean!
    updateUser(id: ID!, name: String, email: String, role: Role): User!
    deleteUser(id: ID!): Boolean!
  }
`;

module.exports = { typeDefs };