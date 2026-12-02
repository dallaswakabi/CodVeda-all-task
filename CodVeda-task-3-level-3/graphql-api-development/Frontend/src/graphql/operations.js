import { gql } from "@apollo/client";

export const ME = gql`
  query {
    me {
      id
      name
      email
      role
    }
  }
`;

export const GET_PRODUCTS = gql`
  query Products($search: String, $page: Int, $limit: Int) {
    products(search: $search, page: $page, limit: $limit) {
      total
      page
      pages
      items {
        id
        name
        description
        price
        stock
        createdBy {
          name
        }
      }
    }
  }
`;

export const GET_USERS = gql`
  query Users($page: Int, $limit: Int) {
    users(page: $page, limit: $limit) {
      id
      name
      email
      role
      createdAt
    }
  }
`;

export const LOGIN = gql`
  mutation Login($input: LoginInput!) {
    login(input: $input) {
      message
      user {
        id
        name
        email
        role
      }
    }
  }
`;

export const REGISTER = gql`
  mutation Register($input: RegisterInput!) {
    register(input: $input) {
      message
      user {
        id
        name
        email
        role
      }
    }
  }
`;

export const LOGOUT = gql`
  mutation {
    logout
  }
`;

export const CREATE_PRODUCT = gql`
  mutation CreateProduct($input: ProductInput!) {
    createProduct(input: $input) {
      id
      name
      description
      price
      stock
    }
  }
`;

export const UPDATE_PRODUCT = gql`
  mutation UpdateProduct(
    $id: ID!
    $input: ProductUpdateInput!
  ) {
    updateProduct(id: $id, input: $input) {
      id
      name
      description
      price
      stock
    }
  }
`;

export const DELETE_PRODUCT = gql`
  mutation DeleteProduct($id: ID!) {
    deleteProduct(id: $id)
  }
`;

export const UPDATE_USER = gql`
  mutation UpdateUser($id: ID!, $name: String, $email: String, $role: Role) {
    updateUser(id: $id, name: $name, email: $email, role: $role) {
      id
      name
      email
      role
    }
  }
`;

export const DELETE_USER = gql`
  mutation DeleteUser($id: ID!) {
    deleteUser(id: $id)
  }
`;