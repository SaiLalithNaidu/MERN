# MERN Workspace

This repository now contains three clear parts:

- `backend/` Express API and MongoDB integration
- `admin/` React admin panel for category management
- `client/` React client storefront for category browsing

## Current Structure

```text
.
|-- admin/
|   |-- src/
|   |   |-- api/
|   |   |-- components/
|   |   |-- layouts/
|   |   `-- pages/
|-- backend/
|   |-- config/
|   |-- middleware/
|   |-- models/
|   |-- routes/
|   |-- uploads/
|   |-- index.js
|   `-- package.json
|-- client/
|   |-- src/
|   |   |-- api/
|   |   |-- components/
|   |   |-- layouts/
|   |   `-- pages/
`-- README.md
```

## Projects

### Backend

- Runtime: Node.js + Express + MongoDB
- Entry: `backend/index.js`
- Main API for categories: `/api/categories`
- Folder: `backend/`

### Admin

- React app for creating, listing, and deleting categories
- Folder: `admin/`
- Default dev port: `5173`

### Client

- React storefront that reads category/product data
- Folder: `client/`
- Default dev port: `5174`

## Run Locally

### Backend

```bash
cd backend
npm install
npm run dev
```

### Admin

```bash
cd admin
npm install
npm run dev
```

### Client

```bash
cd client
npm install
npm run dev
```

## Frontend Environment

Create these files if needed:

- `admin/.env`
- `client/.env`

Use:

```bash
VITE_API_BASE_URL=http://localhost:5000
```
