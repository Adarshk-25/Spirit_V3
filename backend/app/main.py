from dotenv import load_dotenv
load_dotenv()


from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import asset_router

app = FastAPI()

# --- CORS (allow your React dev server) ---
origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,       # use explicit origins in dev
    allow_credentials=True,      # keep True only if you use cookies/auth
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Routers ---
app.include_router(asset_router.router)   # make sure your router has the right prefix

# --- Optional quick checks ---
@app.get("/")
def root():
    return {"ok": True}

@app.get("/health")
def health():
    return {"status": "up"}
