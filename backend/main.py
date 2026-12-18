from fastapi import FastAPI
from members import router as members_router
from events import router as events_router
from registrations import router as registrations_router
from payments import router as payments_router

app = FastAPI(title="COLSA Platform")

app.include_router(members_router)
app.include_router(events_router)
app.include_router(registrations_router)
app.include_router(payments_router)

@app.get("/")
def home():
    return {"message": "Welcome to COLSA Platform"}


