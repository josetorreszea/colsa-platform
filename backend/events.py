from fastapi import APIRouter, HTTPException

from database import get_connection

from decimal import Decimal

from pydantic import BaseModel, Field, AwareDatetime

router = APIRouter(prefix="/events", tags=["Events"])
class EventCreate(BaseModel):
    name: str = Field(min_length=1, max_length=150)
    description: str | None = None
    location: str = Field(min_length=1, max_length=255)
    starts_at: AwareDatetime
    ticket_price: Decimal = Field(
        default=Decimal("0.00"),
        ge=0,
        max_digits=10,
        decimal_places=2
    )
    capacity: int | None = Field(default=None, gt=0)

# GET - Retrieve all events
@router.get("")
def get_events():
    with get_connection() as conn:
        return conn.execute(
            """
            SELECT id, name, description, location,
                   starts_at, ticket_price, capacity,
                   created_by, created_at
            FROM events
            ORDER BY starts_at ASC
            """
        ).fetchall()
    
# POST - Create an event
@router.post("", status_code=201)
def create_event(event: EventCreate):
    with get_connection() as conn:
        return conn.execute(
            """
            INSERT INTO events (
                name,
                description,
                location,
                starts_at,
                ticket_price,
                capacity
            )
            VALUES (%s, %s, %s, %s, %s, %s)
            RETURNING *
            """,
            (
                event.name,
                event.description,
                event.location,
                event.starts_at,
                event.ticket_price,
                event.capacity,
            ),
        ).fetchone()
    
# GET - Retrieve an event by ID
@router.get("/{event_id}")
def get_event(event_id: int):
    with get_connection() as conn:
        event = conn.execute(
            "SELECT * FROM events WHERE id = %s",
            (event_id,),
        ).fetchone()

    if event is None:
        raise HTTPException(
            status_code=404,
            detail="Event not found"
        )

    return event

# PUT - Update an event
@router.put("/{event_id}")
def update_event(event_id: int, event: EventCreate):
    with get_connection() as conn:
        updated_event = conn.execute(
            """
            UPDATE events
            SET name = %s,
                description = %s,
                location = %s,
                starts_at = %s,
                ticket_price = %s,
                capacity = %s
            WHERE id = %s
            RETURNING *
            """,
            (
                event.name,
                event.description,
                event.location,
                event.starts_at,
                event.ticket_price,
                event.capacity,
                event_id,
            ),
        ).fetchone()

    if updated_event is None:
        raise HTTPException(
            status_code=404,
            detail="Event not found"
        )

    return updated_event

# DELETE - Delete an existing event
@router.delete("/{event_id}")
def delete_event(event_id: int):
    with get_connection() as conn:
        deleted_event = conn.execute(
            """
            DELETE FROM events
            WHERE id = %s
            RETURNING id
            """,
            (event_id,),
        ).fetchone()

    if deleted_event is None:
        raise HTTPException(
            status_code=404,
            detail="Event not found"
        )

    return {"message": "Event deleted successfully"}