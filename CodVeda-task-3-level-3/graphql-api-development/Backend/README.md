# GraphQL API Development

A GraphQL API built with **Apollo Server 4**, Express, MongoDB/Mongoose, JWT, and bcrypt.

## Features
- GraphQL endpoint: `POST /graphql`
- Register/login/logout using an HTTP-only JWT cookie
- `me`, paginated `users`, searchable/paginated `products`, and `product` queries
- Product create/update/delete with ownership checks (admins can manage all products)
- Admin-only user directory and user deletion; users can update their own profile
- DataLoader batching, selected fields, `.lean()`, pagination, indexes, and parallel count/data queries

## Setup
1. Install Node.js 18+ and MongoDB.
2. Copy `.env.example` to `.env` and set a strong `JWT_SECRET`.
3. Install and start:

```bash
npm install
npm run dev
```

The API is available at `http://localhost:5000/graphql`.

## Important: create the first administrator
Register normally, then promote the first account directly in MongoDB once:

```javascript
use graphql_api_db
db.users.updateOne({ email: "admin@example.com" }, { $set: { role: "ADMIN" } })
```

Do not expose a public mutation that allows users to promote themselves.

## Example operations

Register:
```graphql
mutation {
  register(input: { name: "Alex", email: "alex@example.com", password: "StrongPass123" }) {
    message
    user { id name email role }
  }
}
```

Login:
```graphql
mutation {
  login(input: { email: "alex@example.com", password: "StrongPass123" }) {
    message
    user { id name email role }
  }
}
```

Current authenticated user:
```graphql
query {
  me { id name email role }
}
```

Create product:
```graphql
mutation {
  createProduct(input: {
    name: "Laptop", description: "Development laptop", price: 850, stock: 5
  }) {
    id name price stock createdBy { name email }
  }
}
```

Search and paginate products:
```graphql
query {
  products(search: "laptop", page: 1, limit: 10) {
    total page pages
    items { id name price stock createdBy { id name } }
  }
}
```

Update product:
```graphql
mutation {
  updateProduct(id: "PRODUCT_ID", input: { price: 799, stock: 8 }) {
    id name price stock
  }
}
```

Admin user management:
```graphql
query {
  users(page: 1, limit: 10) { id name email role }
}
```

## Authentication notes
- Browser clients must send credentials (`credentials: "include"` in fetch / `withCredentials: true` in Axios).
- The JWT is stored in an HTTP-only cookie, not readable by JavaScript.
- For a cross-site production frontend/backend, configure `sameSite: "none"` and `secure: true`, use an exact CORS origin, and add CSRF protection. Use HTTPS.
- The context validates the cookie (or an Authorization Bearer token) on every GraphQL request.
- Authentication and authorization are checked inside resolvers. Never trust a user ID or role supplied by the client.

## Performance and safety practices
- DataLoader batches `createdBy` lookups to reduce N+1 queries.
- `.select()` limits returned columns; password is excluded by default.
- `.lean()` avoids unnecessary Mongoose document hydration for read-only queries.
- Pagination is capped at 50 records per request.
- Text and sort indexes support common product search/list operations.
- `Promise.all` runs page data and count queries concurrently.
- Validate input, enforce ownership, use HTTPS, rate-limit authentication in production, and monitor query complexity/depth.

## Notes
This is an educational starter. Add request rate limiting, CSRF protection, schema query-depth/complexity limits, stronger input validation, and automated tests before production deployment.
