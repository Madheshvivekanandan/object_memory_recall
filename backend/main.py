from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
import os
import uvicorn

app = FastAPI()

# Allow CORS during development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PARENT_DIR = os.path.dirname(BASE_DIR)
IMAGES_DIR = os.path.join(PARENT_DIR, "images")
DIST_DIR = os.path.join(PARENT_DIR, "frontend", "dist")

# Create images dir if it doesn't exist
os.makedirs(IMAGES_DIR, exist_ok=True)

# Mount images directory
app.mount("/images", StaticFiles(directory=IMAGES_DIR), name="images")

@app.get("/api/images")
def list_images():
    """Returns a list of image filenames available in the images directory."""
    if not os.path.exists(IMAGES_DIR):
        return JSONResponse(content={"images": []})
        
    valid_extensions = {".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg"}
    images = []
    
    for filename in os.listdir(IMAGES_DIR):
        ext = os.path.splitext(filename)[1].lower()
        if ext in valid_extensions:
            images.append(filename)
            
    return JSONResponse(content={"images": images})

# Fallback for SPA routing if dist exists
if os.path.exists(DIST_DIR):
    app.mount("/", StaticFiles(directory=DIST_DIR, html=True), name="dist")
else:
    @app.get("/")
    def index():
        return {"message": "Frontend not built. Please run 'npm run build' in frontend directory."}

    @app.get("/{full_path:path}")
    def fallback(full_path: str):
        return {"message": "Frontend not built"}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=3005, reload=True)
