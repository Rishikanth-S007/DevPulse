# DevPulse

DevPulse is a full-stack developer productivity and repository management platform. It combines a React dashboard with a Spring Boot REST API to give engineering teams a single place to manage repositories, review commit activity, track issues and pull requests, monitor productivity, and generate reports.

## Features

- JWT-based authentication with user registration and login
- Role-aware access for administrators and developers
- Repository creation, ownership, update, and deletion
- Commit activity tracking
- Issue tracking with create, update, and delete workflows
- Pull request submission, review, merge, and rejection workflows
- Individual and team productivity scoring
- Team, repository, and activity reports
- Administrator dashboard with user and system statistics
- Swagger/OpenAPI documentation for the backend API
- Responsive dashboard built with React and Ant Design

## Architecture

```text
DevPulse/
├── backend/                 # Spring Boot REST API
│   ├── src/main/java/       # Controllers, services, security, models
│   └── src/main/resources/  # Application configuration
├── frontend/                # React single-page application
│   ├── src/pages/           # Application screens
│   ├── src/components/      # Reusable UI components
│   └── src/services/        # API and authentication clients
└── README.md
```

### Technology stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, React Router, Redux Toolkit, Ant Design, Axios |
| Backend | Java 17, Spring Boot 3.2, Spring Web, Spring Data JPA |
| Security | Spring Security, JWT, BCrypt |
| Database | MySQL 8+ |
| API documentation | Springdoc OpenAPI / Swagger UI |
| Build tools | npm, Maven Wrapper |

## Prerequisites

Install the following before running the project:

- Java 17 or newer
- Node.js 18 or newer and npm
- MySQL 8 or newer
- Git

## Getting started

### 1. Clone the repository

```bash
git clone https://github.com/Rishikanth-S007/DevPulse.git
cd DevPulse
```

### 2. Configure MySQL

Create a MySQL user with permission to create and update the application database, or use an existing development user. The default configuration connects to:

```text
Database: DevPulse
Host: localhost
Port: 3306
```

`application.properties` holds no secrets. Everything sensitive is read from environment variables, and `.env.example` lists the names. The backend refuses to start without a `JWT_SECRET` of at least 32 characters:

```bash
export DB_PASSWORD='your-mysql-password'
export JWT_SECRET="$(openssl rand -base64 48)"
```

To run without MySQL, start the seeded in-memory demo instead:

```bash
SPRING_PROFILES_ACTIVE=demo ./mvnw spring-boot:run
```

The application uses Hibernate's `ddl-auto=update` setting for development. Use an explicit migration strategy before deploying to production.

### 3. Start the backend

From the repository root:

```bash
cd backend
./mvnw spring-boot:run
```

On Windows PowerShell, use:

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

The API starts at `http://localhost:8080`.

The backend seeds one administrator account on startup only when `ADMIN_PASSWORD` is set and the username does not already exist. There is no default password: without the variable, no administrator is created.

| Variable | Default |
| --- | --- |
| `ADMIN_USERNAME` | `admin` |
| `ADMIN_PASSWORD` | none (required to seed) |
| `ADMIN_EMAIL` | `admin@devpulse.local` |
| `ADMIN_FULL_NAME` | `System Administrator` |

Self-registration always creates a `ROLE_DEVELOPER` account. Managers and admins are created by seeding or by an administrator.

### Hosted demo

`render.yaml` deploys the API as a Docker service with `SPRING_PROFILES_ACTIVE=demo`. That profile uses an in-memory H2 database, reseeded on every start with a small labelled sample team, and does not create an administrator. Set `CORS_ALLOWED_ORIGINS` to the frontend origin and `DEMO_PASSWORD` to the password for the `demo.manager` and `demo.dev` accounts. `GET /api/health` is the health check.

### 4. Start the frontend

Open a second terminal:

```bash
cd frontend
npm install
npm start
```

The dashboard starts at `http://localhost:3000` and uses the backend at `http://localhost:8080/api` by default.

## Application routes

| Route | Description |
| --- | --- |
| `/login` | Sign in |
| `/register` | Create a developer account |
| `/repositories` | Manage repositories |
| `/commits` | Review commit activity |
| `/pull-requests` | Manage pull requests |
| `/issues` | Track issues |
| `/productivity` | View productivity scores |
| `/reports` | View team and repository reports |
| `/admin` | View administrator statistics |

## API overview

All protected endpoints require a bearer token:

```http
Authorization: Bearer <jwt-token>
```

| Resource | Base path | Operations |
| --- | --- | --- |
| Authentication | `/api/auth` | Login and registration |
| Repositories | `/api/repositories` | List, view, create, update, delete |
| Commits | `/api/commits` | List and record commit activity |
| Issues | `/api/issues` | List, create, update, delete |
| Pull requests | `/api/pullrequests` | Create, list, merge, reject |
| Productivity | `/api/productivity` | View personal and team scores |
| Reports | `/api/reports` | Team, repository, and activity reports |
| Administration | `/api/admin` | System statistics and user management |

Interactive API documentation is available at:

- `http://localhost:8080/swagger-ui.html`
- `http://localhost:8080/v3/api-docs`

## Development commands

### Frontend

```bash
npm start       # Start the development server
npm test        # Run the test watcher
npm run build   # Create a production build
```

### Backend

```bash
./mvnw spring-boot:run   # Run the API
./mvnw test              # Run backend tests
./mvnw clean package     # Build the application
```

On Windows, replace `./mvnw` with `.\mvnw.cmd`.

## Configuration notes

- The frontend API base URL is defined in `frontend/src/services/api.js`.
- CORS origins come from `CORS_ALLOWED_ORIGINS` (default `http://localhost:3000`).
- JWT authentication is stateless; tokens are stored by the frontend and attached to API requests.
- Database schema updates are managed automatically in development through Hibernate.
- Use environment-specific configuration and a secret manager for production credentials.

## Security

Before deploying DevPulse:

1. Set a strong `JWT_SECRET` and database password through the environment. Rotate them if they were ever committed.
2. Set `CORS_ALLOWED_ORIGINS` to the production frontend origin only.
3. Use HTTPS for both frontend and backend traffic.
4. Disable SQL logging and review database permissions.
5. Replace automatic schema updates with versioned database migrations.
6. Store secrets outside source control.

## Contributing

1. Create a focused branch from `main`.
2. Make a small, well-scoped change.
3. Run the relevant frontend and backend checks.
4. Open a pull request with a clear description and validation notes.

## License

No license has been published for this repository yet. Add a `LICENSE` file before distributing DevPulse or accepting external contributions under defined terms.
