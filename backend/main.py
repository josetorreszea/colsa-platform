from fastapi import FastAPI
from members import router as members_router

app = FastAPI(title="COLSA Platform")

app.include_router(members_router)


@app.get("/")
def home():
    return {"message": "Welcome to COLSA Platform"}


@app.get("/events")
def get_events():
    return [
        {"id": 1, "name": "Food Sale"},
        {"id": 2, "name": "Cultural Night"}
    ]