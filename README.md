# Object Placement Memory Game 🧠🧩

A modern, visually stunning grid-based memory game where players are challenged to memorize the positions of various objects on a grid and then reconstruct that grid entirely from memory!

## 🎮 Game Logic & Rules

### Phases
The game is split into distinct phases:
1. **Setup**: The player selects their preferred difficulty (Easy, Medium, Hard).
2. **Memorize**: A grid of images is presented for a limited amount of time. The player must actively memorize which image is in which cell.
3. **Play**: The grid is cleared! All the correct images, plus a set of **distractor** images, are shuffled into a tray at the bottom. The player must drag and drop the images from the tray back into their correct positions on the grid.
4. **Results**: The game calculates the player's score and accuracy based on how many images were placed correctly.

### Difficulty Levels
*   **Easy**: 3×3 grid | 15s memorize time | 4 Distractors
*   **Medium**: 4×4 grid | 10s memorize time | 6 Distractors
*   **Hard**: 5×5 grid | 7s memorize time | 8 Distractors

### Scoring
Each correct placement awards **20 points**.
*   *Max Easy Score:* 180 points
*   *Max Medium Score:* 320 points
*   *Max Hard Score:* 500 points

---

## 🛠 Setup & How to Run

The entire application (both the frontend React SPA and the backend Python FastAPI server) is containerized for extreme ease of use.

### Prerequisites
*   [Docker](https://docs.docker.com/get-docker/) & Docker Compose installed.

### 1. Add your Images
*Do not skip this step!*
The game feeds off images placed in the local directory.
Place your square images (transparent `.png`, `.webp`, or `.svg` look best!) inside the root `/images` folder. 
*   **Minimum images needed for Hard Mode:** 33 unique images.

### 2. Run the Application
Open your terminal in the root directory and run:
```bash
docker-compose up --build
```
This multi-stage Docker build will:
1. Build the React+Vite frontend.
2. Spin up a lightweight Python API on Port 3005 that serves the static images, the frontend, and the API endpoints.

### 3. Play!
Open your browser and navigate to:
[`http://localhost:3005`](http://localhost:3005)

---

## 🏗 Technology Stack

This project was built with a modern web stack favoring speed, aesthetics, and simplicity:

*   **Frontend**: React 18 powered by Vite.
*   **Drag & Drop**: `react-dnd` with the `react-dnd-html5-backend`.
*   **Backend / API**: Python 3.11 with FastAPI and Uvicorn.
*   **Styling**: Vanilla CSS utilizing a dark, glassmorphism aesthetic with engaging keyframe animations.
*   **Deployment**: Docker & Docker Compose.

### Note on Architecture
*   `frontend/`: Contains the entire React application. `npm run dev` can be used here for local frontend development (which proxies API calls via `vite.config.js`).
*   `backend/`: Contains the `main.py` FastAPI server which powers the `GET /api/images` endpoint that feeds the React app.
*   `images/`: The directly-mounted Docker volume. This allows you to add or remove images from the game while the container is actively running without a rebuild!
