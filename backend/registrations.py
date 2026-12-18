from fastapi import APIRouter, HTTPException

from database import get_connection
from pydantic import BaseModel, Field

router = APIRouter(
    prefix="/events",
    tags=["Registrations"]
)

class RegistrationCreate(BaseModel):
    member_id: int = Field(gt=0)
# GET - Retrieve registrations for an event



@router.get("/{event_id}/registrations")
def get_registrations(event_id: int):
    with get_connection() as conn:

        event = conn.execute(
            "SELECT id FROM events WHERE id = %s",
            (event_id,),
        ).fetchone()

        if event is None:
            raise HTTPException(
                status_code=404,
                detail="Event not found"
            )

        return conn.execute(
            """
            SELECT
                r.id,
                r.member_id,
                m.name,
                r.status,
                r.registered_at
            FROM registrations AS r
            JOIN members AS m ON r.member_id = m.id
            WHERE r.event_id = %s
            ORDER BY r.registered_at ASC
            """,
            (event_id,),
        ).fetchall()
    
# POST - Register a member for an event
@router.post("/{event_id}/registrations", status_code=201)

def create_registration(event_id: int, registration: RegistrationCreate):
    with get_connection() as conn:

        # Verify that the event exists
        event = conn.execute(
            "SELECT capacity FROM events WHERE id = %s FOR UPDATE",
            (event_id,),
        ).fetchone()

        if event is None:
            raise HTTPException(
                status_code=404,
                detail="Event not found"
            )

        # Verify that the member exists
        member = conn.execute(
            "SELECT id FROM members WHERE id = %s FOR KEY SHARE",
            (registration.member_id,),
        ).fetchone()

        if member is None:
            raise HTTPException(
                status_code=404,
                detail="Member not found"
            )

        # Prevent duplicate registrations
        existing = conn.execute(
            """
            SELECT id FROM registrations
            WHERE member_id = %s
            AND event_id = %s
            AND status = 'confirmed'
            """,
            (registration.member_id, event_id),
        ).fetchone()

        if existing:
            raise HTTPException(
                status_code=409,
                detail="Member already registered"
            )

        # Check event capacity
        if event["capacity"] is not None:
            result = conn.execute(
                """
                SELECT COUNT(*) AS total
                FROM registrations
                WHERE event_id = %s
                AND status = 'confirmed'
                """,
                (event_id,),
            ).fetchone()

            if result["total"] >= event["capacity"]:
                raise HTTPException(
                    status_code=409,
                    detail="Event is full"
                )

        # Create or reactivate registration
        return conn.execute(
            """
            INSERT INTO registrations (member_id, event_id)
            VALUES (%s, %s)
            ON CONFLICT (member_id, event_id)
            DO UPDATE SET
                status = 'confirmed',
                registered_at = CURRENT_TIMESTAMP
            RETURNING *
            """,
            (registration.member_id, event_id),
        ).fetchone()
    
    # PATCH - Cancel an existing registration
@router.patch("/{event_id}/registrations/{member_id}/cancel")
def cancel_registration(event_id: int, member_id: int):
    with get_connection() as conn:
        registration = conn.execute(
            """
            UPDATE registrations
            SET status = 'cancelled'
            WHERE event_id = %s
            AND member_id = %s
            AND status = 'confirmed'
            RETURNING *
            """,
            (event_id, member_id),
        ).fetchone()

        if registration is None:
            raise HTTPException(
                status_code=404,
                detail="Active registration not found"
            )

        return registration