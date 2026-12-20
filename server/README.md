# GameVault — Personal Game Library & Tracker

A lightweight RESTful API and web application for cataloging video games, tracking completion statuses, rating titles, and filtering your personal backlog.

## Team Members

* **Aray Uakyt** (Team Leader) — Server architecture, static client hosting, catalog filtering (`search`, `status`, `limit`), and seed data.
* **Sultanali Baltabay** — `GET` and `POST` endpoints, game creation and updates (`PUT`/`PATCH`), input validation, and string sanitization.
* **Rizabek Begen** — Request duration logger middleware, ID parameter validation, `DELETE` endpoint, and API documentation.
* **Alikhan Smagul** — Centralized `404`/`500` error handling, malformed JSON parsing protection, multi-field search refinement, and frontend interface.

---

## Installation & Running

### Prerequisites
* **Node.js**: `v20.0.0` or higher (recommended `v22+` for native `--watch` support and ES Modules).

### Setup & Launch
1. Navigate to the `server` directory:
   ```bash
   cd server
   ```
2. Install exact dependencies using the lockfile:
   ```bash
   npm ci
   ```
3. Start the server in development mode (auto-restarts on file changes):
   ```bash
   npm run dev
   ```
   *(Alternatively, run `npm start` for standard production execution without file watching.)*

4. The server runs by default on **port `3000`** (configurable via the `PORT` environment variable):
   * API Base URL: `http://localhost:3000/api/games`
   * Web Client: `http://localhost:3000`

---

## API Endpoints

All endpoints are mounted under `/api/games`.

| Method | Path | Request Body / Query Parameters | Success Code | Error Codes |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/games` | **Query (optional):** `search` (matches title, platform, review), `status` (`Playing`, `Completed`, `Backlog`, `Dropped`), `limit` (positive integer) | `200 OK` | `400 Bad Request`, `500 Internal Server Error` |
| `GET` | `/api/games/:id` | **Params:** `id` (numeric game ID) | `200 OK` | `400 Bad Request`, `404 Not Found`, `500 Internal Server Error` |
| `POST` | `/api/games` | **JSON Body:** `{ "title": string, "platform": string, "year": number, "status": string, "rating": number, "review"?: string, "coverUrl"?: string }` | `201 Created` | `400 Bad Request`, `500 Internal Server Error` |
| `PUT` | `/api/games/:id` | **Params:** `id`<br>**JSON Body:** Full game object (`title`, `platform`, `year`, `status`, `rating`, `review`, `coverUrl`) | `200 OK` | `400 Bad Request`, `404 Not Found`, `500 Internal Server Error` |
| `PATCH` | `/api/games/:id` | **Params:** `id`<br>**JSON Body:** Partial game fields to update (`title`, `platform`, `year`, `status`, `rating`, `review`, `coverUrl`) | `200 OK` | `400 Bad Request`, `404 Not Found`, `500 Internal Server Error` |
| `DELETE` | `/api/games/:id` | **Params:** `id` (numeric game ID) | `204 No Content` | `400 Bad Request`, `404 Not Found`, `500 Internal Server Error` |

---

## Folder Structure

```text
server/
├── src/
│   ├── controllers/   # Request handlers, input validation, and HTTP response formatting
│   ├── middleware/    # Custom request logger, numeric ID validator, and 404/500 error handlers
│   ├── models/        # In-memory game catalog array and data manipulation/filtering functions
│   ├── routes/        # Express Router definitions mapping URLs to controller actions
│   ├── app.js         # Express application setup, global middleware registration, and static serving
│   └── server.js      # Entry point that binds the app to the configured network port
├── package.json       # Project metadata, ES module configuration, and npm scripts
├── package-lock.json  # Locked dependency tree for reproducible installations
└── README.md          # Server documentation, setup guide, and API reference
```

---

## Example Request & Response

### Request (`curl`)
Create a new game entry in the library:

```bash
curl -i -X POST http://localhost:3000/api/games \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Hades II",
    "platform": "PC",
    "year": 2024,
    "status": "Playing",
    "rating": 9.5,
    "review": "Fast-paced roguelike action with incredible art and soundtrack."
  }'
```

### Response
```http
HTTP/1.1 201 Created
Content-Type: application/json; charset=utf-8

{
  "id": 9,
  "title": "Hades II",
  "platform": "PC",
  "year": 2024,
  "status": "Playing",
  "rating": 9.5,
  "review": "Fast-paced roguelike action with incredible art and soundtrack.",
  "coverUrl": ""
}
```