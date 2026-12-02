# Node.js User Management API

A RESTful backend API built with Node.js and Express.js for user authentication, authorization, and user management,product management. The API supports secure login using JWT stored in HTTP-only cookies, protected routes, and CRUD operations for users.

## Features

- User registration and login
- JWT authentication using HTTP-only cookies
- Secure password hashing with bcrypt
- Protected API routes
- Role-based authorization
- User CRUD operations
- Logout and cookie clearing
- MongoDB database integration
- RESTful API structure

## Prerequisites

- Node.js (v20 or higher)
- MongoDB
- npm

## Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/dallaswakabi/codveda_task_3_level_2_backend.git
   cd <your-project-folder>
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Configure environment variables.

   Create a `.env` file in the root directory:

   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/your_database
   JWT_SECRET=your_secure_jwt_secret
   NODE_ENV=development
   CLIENT_URL=https://codveda-task-3-level-2.onrender.com
   ```

   Replace the example values with your actual configuration.

4. Start the development server:

   ```bash
   npm run dev
   ```

   Or start the production server:

   ```bash
   npm start
   ```

## Usage

Once the server is running, the API will be available at:

```text
https://codveda-task-3-level-2.onrender.com
```

The frontend should send requests with credentials enabled when using cookie-based authentication.

Example using Axios:

```javascript
const response = await axios.get(
  "https://codveda-task-3-level-2.onrender.com/api/users/dashboard/user/getAll",
  {
    withCredentials: true,
  }
);
```
## Credential Of Admin Panel 
- username: codved@gmail.com
- password: codveda@123

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Authenticate user and set JWT cookie |
| POST | `/api/auth/logout` | Clear authentication cookie |
| GET | `/api/auth/me` | Get authenticated user |

### User Management

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/users/dashboard/user/getAll` | Retrieve all users |
| GET | `/api/users/:id` | Retrieve a user by ID |
| POST | `/api/users` | Create a new user |
| PUT | `/api/users/:id` | Update a user |
| DELETE | `/api/users/:id` | Delete a user |

### Product Management

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/products/getAll` | Retrieve all users |
| GET | `/api/products/:id` | Retrieve a Product by ID |
| POST | `/api/products/create` | Create a new Product |
| PUT | `/api/products/:id` | Update a product |
| DELETE | `/api/products/:id` | Delete a product |


## Authentication

This project uses JSON Web Tokens (JWT) for authentication.

After a successful login, the server stores the token in an HTTP-only cookie. The cookie is automatically sent by the browser with requests when credentials are enabled.

The authentication middleware verifies the token before allowing access to protected routes.

## Environment Variables

| Variable | Description |
|---|---|
| `PORT` | Server port |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign JWT tokens |
| `NODE_ENV` | Application environment |
| `CLIENT_URL` | Frontend URL for CORS configuration |

## Technologies Used

- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- bcrypt
- Axios

## Security

- Passwords are hashed before being stored.
- Authentication cookies use the HTTP-only option.
- Protected routes require a valid JWT.
- Role-based authorization restricts access to administrative functionality.
- CORS is configured to allow requests from the frontend application.

## License

This project is licensed under the MIT License.

# codveda_task_3_level_2_backend