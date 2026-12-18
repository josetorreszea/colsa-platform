from decimal import Decimal
from typing import Literal

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field, ConfigDict

from database import get_connection


router = APIRouter(
    prefix="/events",
    tags=["Payments"]
)


class PaymentCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    member_id: int | None = Field(default=None, gt=0)

    amount: Decimal = Field(
        gt=0,
        max_digits=10,
        decimal_places=2
    )

    payment_method: Literal["zelle", "venmo", "cash"]

    category: Literal["ticket", "food"]


# POST - Record a new payment
@router.post("/{event_id}/payments", status_code=201)
def create_payment(event_id: int, payment: PaymentCreate):
    with get_connection() as conn:

        # Verify that the event exists
        event = conn.execute(
            "SELECT id FROM events WHERE id = %s FOR KEY SHARE",
            (event_id,),
        ).fetchone()

        if event is None:
            raise HTTPException(
                status_code=404,
                detail="Event not found"
            )

        # Verify member if provided
        if payment.member_id is not None:
            member = conn.execute(
                "SELECT id FROM members WHERE id = %s FOR KEY SHARE",
                (payment.member_id,),
            ).fetchone()

            if member is None:
                raise HTTPException(
                    status_code=404,
                    detail="Member not found"
                )

        # Record payment
        return conn.execute(
            """
            INSERT INTO payments (
                event_id,
                member_id,
                amount,
                payment_method,
                category
            )
            VALUES (%s, %s, %s, %s, %s)
            RETURNING *
            """,
            (
                event_id,
                payment.member_id,
                payment.amount,
                payment.payment_method,
                payment.category,
            ),
        ).fetchone()
    
# PATCH - Confirm a pending payment
@router.patch("/{event_id}/payments/{payment_id}/confirm")
def confirm_payment(event_id: int, payment_id: int):
    with get_connection() as conn:

        # Retrieve and lock the payment
        payment = conn.execute(
            """
            SELECT status FROM payments
            WHERE id = %s AND event_id = %s
            FOR UPDATE
            """,
            (payment_id, event_id),
        ).fetchone()

        if payment is None:
            raise HTTPException(
                status_code=404,
                detail="Payment not found"
            )

        # Only pending payments can be confirmed
        if payment["status"] != "pending":
            raise HTTPException(
                status_code=409,
                detail="Payment is not pending"
            )

        # Confirm payment
        return conn.execute(
            """
            UPDATE payments
            SET status = 'confirmed',
                confirmed_at = CURRENT_TIMESTAMP
            WHERE id = %s AND event_id = %s
            RETURNING *
            """,
            (payment_id, event_id),
        ).fetchone()
    
# GET - Retrieve financial summary for an event
@router.get("/{event_id}/payments/summary")
def get_payment_summary(event_id: int):
    with get_connection() as conn:

        summary = conn.execute(
            """
            SELECT
                e.id AS event_id,
                e.name AS event_name,

                COUNT(p.id) FILTER (
                    WHERE p.status = 'confirmed'
                ) AS confirmed_payments,

                COUNT(p.id) FILTER (
                    WHERE p.status = 'pending'
                ) AS pending_payments,

                COALESCE(SUM(p.amount) FILTER (
                    WHERE p.status = 'confirmed'
                ), 0) AS total_revenue,

                COALESCE(SUM(p.amount) FILTER (
                    WHERE p.status = 'pending'
                ), 0) AS pending_amount,

                COALESCE(SUM(p.amount) FILTER (
                    WHERE p.category = 'ticket'
                    AND p.status = 'confirmed'
                ), 0) AS ticket_revenue,

                COALESCE(SUM(p.amount) FILTER (
                    WHERE p.category = 'food'
                    AND p.status = 'confirmed'
                ), 0) AS food_revenue

            FROM events AS e
            LEFT JOIN payments AS p ON e.id = p.event_id
            WHERE e.id = %s
            GROUP BY e.id, e.name
            """,
            (event_id,),
        ).fetchone()

        if summary is None:
            raise HTTPException(
                status_code=404,
                detail="Event not found"
            )

        return summary
    
# GET - Retrieve payment history for an event
@router.get("/{event_id}/payments")
def get_payments(event_id: int):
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
                p.id,
                p.event_id,
                p.member_id,
                m.name AS member_name,
                p.amount,
                p.payment_method,
                p.category,
                p.status,
                p.created_at,
                p.confirmed_at
            FROM payments AS p
            LEFT JOIN members AS m
                ON p.member_id = m.id
            WHERE p.event_id = %s
            ORDER BY p.created_at DESC, p.id DESC
            """,
            (event_id,),
        ).fetchall()
    
    # PATCH - Reject a pending payment
@router.patch("/{event_id}/payments/{payment_id}/reject")
def reject_payment(event_id: int, payment_id: int):
    with get_connection() as conn:

        # Retrieve and lock the payment
        payment = conn.execute(
            """
            SELECT status FROM payments
            WHERE id = %s AND event_id = %s
            FOR UPDATE
            """,
            (payment_id, event_id),
        ).fetchone()

        if payment is None:
            raise HTTPException(
                status_code=404,
                detail="Payment not found"
            )

        # Only pending payments can be rejected
        if payment["status"] != "pending":
            raise HTTPException(
                status_code=409,
                detail="Payment is not pending"
            )

        # Reject payment
        return conn.execute(
            """
            UPDATE payments
            SET status = 'rejected'
            WHERE id = %s AND event_id = %s
            RETURNING *
            """,
            (payment_id, event_id),
        ).fetchone()