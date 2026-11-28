# SmartHome

SmartHome brings the web frontend, backend API, and standalone Swagger UI into one repository. The application manages homes, rooms, devices, and switches, with role-based dashboards and SMS one-time-password sign-in.

| Directory | Purpose | Local URL |
| --- | --- | --- |
| [`smartHome_backend`](smartHome_backend/README.md) | NestJS API backed by MongoDB | <http://localhost:3001> |
| [`smartHome_frontend`](smartHome_frontend/) | React and Vite web application | <http://localhost:8080> |
| [`smartHome_swagger`](smartHome_swagger/README.md) | Standalone Swagger UI for the checked-in OpenAPI spec | <http://localhost:3002> |

## Run locally

Install Node.js and npm, and start a local MongoDB instance or obtain a MongoDB connection string. Run each block from the repository root in a separate terminal.

### Backend

```bash
cd smartHome_backend
npm ci
cp -n .env.example .env
npm run start:dev
```

Set `MONGODB_URI` in `smartHome_backend/.env` if you use a different address from the example. Configure the SMS provider variables in that file to send one-time passwords. Check the API at <http://localhost:3001/health> and use <http://localhost:3001/docs> to try API requests against the running backend.

### Frontend

```bash
cd smartHome_frontend
npm ci
VITE_API_BASE_URL=http://localhost:3001 npm run dev
```

Set `VITE_API_BASE_URL` when running or building the frontend for a different backend. Without it, the frontend defaults to the deployed API.

### Standalone Swagger UI

```bash
cd smartHome_swagger
npm install
npm start
```

Open <http://localhost:3002> to browse the standalone documentation.

## Push to a new repository

Create an empty remote repository. From the main SmartHome directory, run the following and replace `YOUR_REMOTE_URL` with its Git URL.

```bash
git init -b main
git add README.md smartHome_backend smartHome_frontend smartHome_swagger
git diff --cached --stat
git commit -m "Combine SmartHome projects"
git remote add origin YOUR_REMOTE_URL
git push -u origin main
```
