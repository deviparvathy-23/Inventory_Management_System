from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import engine, Base
from .routers import auth, categories, suppliers, products, purchases, sales, dashboard, reports

# Automatically trigger database table creation inside Supabase on start
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Inventory Management System API",
    description="Robust backend API for managing products, categories, suppliers, sales, purchases, and analytics reports.",
    version="1.0.0",
    docs_url="/docs",      # Swagger UI endpoint
    redoc_url="/redoc"    # Redoc alternative documentation
)

# CORS (Cross-Origin Resource Sharing) middleware configuration
# Essential to enable the frontend React dev servers to communicate with the FastAPI backend
origins = [
    "http://localhost:5173",      # Default Vite React port
    "http://127.0.0.1:5173",
    "http://localhost:3000",      # Alternative frontend port
    "http://127.0.0.1:3000"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],  # Permits GET, POST, PUT, DELETE, etc.
    allow_headers=["*"],  # Permits headers like Authorization, Content-Type
)

# Register routers
app.include_router(auth.router)
app.include_router(categories.router)
app.include_router(suppliers.router)
app.include_router(products.router)
app.include_router(purchases.router)
app.include_router(sales.router)
app.include_router(dashboard.router)
app.include_router(reports.router)

@app.get("/")
def read_root():
    """Service status check endpoint."""
    return {
        "status": "healthy",
        "project": "Inventory Management System API",
        "documentation": "/docs"
    }
