# Expense Tracker Backend API

A RESTful API for managing personal expenses and income transactions, built with Node.js, Express, TypeScript, and MongoDB.

## Features

- User authentication (register/login) with JWT
- CRUD operations for transactions
- Transaction filtering by type, category, and date range
- Soft delete functionality
- Input validation with Zod
- API documentation with Swagger
- Comprehensive test coverage

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: MongoDB (MongoDB Atlas)
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: Zod
- **Testing**: Jest + Supertest
- **API Documentation**: Swagger/OpenAPI

## Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- MongoDB Atlas account (or local MongoDB instance)
- Docker and Docker Compose (optional, for containerized development)

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create environment files:

Create `.env` file for development:
```env
NODE_ENV=development
PORT=3000
API_URL=http://localhost:3000
MONGODB_URI=your_mongodb_connection_string
FRONTEND_ORIGIN=http://localhost:3001
SWAGGER_USERNAME=admin
SWAGGER_PASSWORD=your_secure_password
JWT_SECRET=your_jwt_secret_key_at_least_32_characters
```

Create `.env.test` file for testing:
```env
NODE_ENV=test
PORT=3000
API_URL=http://localhost:3000
MONGODB_URI=your_test_mongodb_connection_string
FRONTEND_ORIGIN=http://localhost:3001
SWAGGER_USERNAME=admin
SWAGGER_PASSWORD=testpassword123
JWT_SECRET=test-jwt-secret-key-for-testing-at-least-32-characters
```

## Running the Application

### Development Mode (Local)
```bash
npm run dev
```
The server will start on `http://localhost:3000` with hot-reload enabled.

### Development Mode (Docker)
```bash
# Build and start containers
docker-compose up --build

# Or run in detached mode (background)
docker-compose up -d

# View logs
docker-compose logs -f app

# Stop containers
docker-compose down
```

The server will start on `http://localhost:3000` with hot-reload enabled. Any changes to your source files will automatically restart the server inside the container.

### Production Mode
```bash
npm run build
npm start
```

### Testing
```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run specific test file
npm test auth.test.ts
npm test create-transaction

# Run with coverage
npm run test:coverage
```

## API Documentation

Once the server is running, visit:
- Swagger UI: `http://localhost:3000/api/docs`
- Credentials: Use the `SWAGGER_USERNAME` and `SWAGGER_PASSWORD` from your `.env` file

## Available Scripts

```bash
npm run dev          # Start development server with hot-reload
npm run build        # Build TypeScript to JavaScript
npm start            # Start production server
npm test             # Run tests
npm run test:watch   # Run tests in watch mode
```

## Docker Commands

```bash
# Build and start all services
docker-compose up --build

# Start services in background
docker-compose up -d

# Stop all services
docker-compose down

# View logs
docker-compose logs -f

# View app logs only
docker-compose logs -f app

# Rebuild a specific service
docker-compose build app

# Remove all containers and volumes
docker-compose down -v
```

## Testing

The project uses Jest and Supertest for testing. Tests are organized by feature:

- **Auth Tests**: User registration and login
- **Transaction Tests**: All CRUD operations, organized by endpoint

Tests run sequentially to avoid database conflicts. Each test suite creates unique users to prevent collisions.

## Security Features

- Password hashing with bcrypt
- JWT-based authentication
- Protected routes requiring valid tokens
- Input validation with Zod
- MongoDB injection prevention
- CORS configuration

## Error Handling

The API returns consistent error responses:

```json
{
  "error": "Error message",
  "details": "Additional details (if available)"
}
```

Common HTTP status codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request (validation errors)
- `401` - Unauthorized
- `404` - Not Found
- `500` - Internal Server Error

## Docker Setup

The project includes Docker configuration for containerized development:

### Files
- `Dockerfile.dev` - Development Dockerfile with hot-reload support
- `docker-compose.yml` - Orchestrates app and MongoDB containers
- `.dockerignore` - Excludes unnecessary files from Docker builds

### Features
- **Hot Reload**: Source code changes automatically restart the server
- **Volume Mounting**: Local files are synced with the container
- **MongoDB Container**: Optional local MongoDB instance (or use MongoDB Atlas)
- **Environment Variables**: Loaded from `.env` file
- **Isolated Environment**: Consistent development environment across teams

### Architecture
```
┌─────────────────────────────────────┐
│   Docker Compose Network            │
│                                     │
│  ┌──────────────┐  ┌─────────────┐ │
│  │   App        │  │   MongoDB   │ │
│  │  (Node.js)   │──│   (Optional)│ │
│  │  Port: 3000  │  │ Port: 27017 │ │
│  └──────────────┘  └─────────────┘ │
└─────────────────────────────────────┘
```

**Note**: The MongoDB container is optional. You can use MongoDB Atlas instead by configuring the `MONGODB_URI` in your `.env` file.

## Contributing

1. Create a feature branch
2. Make your changes
3. Write/update tests
4. Ensure all tests pass
5. Submit a pull request

## License

MIT

## Support

For issues and questions, please create an issue in the repository.
