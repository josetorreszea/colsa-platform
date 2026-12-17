from typing import Annotated

from fastapi import APIRouter, HTTPException
from psycopg.errors import UniqueViolation
from pydantic import BaseModel, ConfigDict, EmailStr, Field, StringConstraints

from database import get_connection


router = APIRouter(prefix="/members", tags=["Members"])


class MemberInput(BaseModel):
    model_config = ConfigDict(extra="forbid")

    name: Annotated[
        str,
        StringConstraints(
            strip_whitespace=True,
            min_length=1,
            max_length=100
        )
    ]
    email: EmailStr = Field(max_length=255)


class MemberResponse(BaseModel):
    id: int
    name: str
    email: str
    role: str


# GET - Retrieve all members
@router.get("", response_model=list[MemberResponse])
def get_members(role: str | None = None):
    with get_connection() as conn:
        if role is None:
            return conn.execute(
                "SELECT id, name, email, role FROM members ORDER BY id"
            ).fetchall()

        return conn.execute(
            "SELECT id, name, email, role FROM members WHERE role = %s ORDER BY id",
            (role,),
        ).fetchall()


# GET - Count members
@router.get("/count")
def count_members(role: str | None = None):
    with get_connection() as conn:
        if role is None:
            return conn.execute(
                "SELECT COUNT(*) AS total FROM members"
            ).fetchone()

        return conn.execute(
            "SELECT COUNT(*) AS total FROM members WHERE role = %s",
            (role,),
        ).fetchone()


# GET - Retrieve a member by ID
@router.get("/{member_id}", response_model=MemberResponse)
def get_member(member_id: int):
    with get_connection() as conn:
        member = conn.execute(
            "SELECT id, name, email, role FROM members WHERE id = %s",
            (member_id,),
        ).fetchone()

    if member is None:
        raise HTTPException(
            status_code=404,
            detail="Member not found"
        )

    return member


# POST - Create a member
@router.post("", status_code=201, response_model=MemberResponse)
def create_member(member: MemberInput):
    with get_connection() as conn:
        created = conn.execute(
            """
            INSERT INTO members (name, email)
            VALUES (%s, %s)
            ON CONFLICT (email) DO NOTHING
            RETURNING id, name, email, role
            """,
            (member.name, member.email),
        ).fetchone()

    if created is None:
        raise HTTPException(
            status_code=409,
            detail="Email already registered"
        )

    return created


# PUT - Update a member
@router.put("/{member_id}", response_model=MemberResponse)
def update_member(member_id: int, member: MemberInput):
    try:
        with get_connection() as conn:
            updated = conn.execute(
                """
                UPDATE members
                SET name = %s, email = %s
                WHERE id = %s
                RETURNING id, name, email, role
                """,
                (member.name, member.email, member_id),
            ).fetchone()

    except UniqueViolation as exc:
        raise HTTPException(
            status_code=409,
            detail="Email already registered"
        ) from exc

    if updated is None:
        raise HTTPException(
            status_code=404,
            detail="Member not found"
        )

    return updated


# DELETE - Remove a member
@router.delete("/{member_id}")
def delete_member(member_id: int):
    with get_connection() as conn:
        deleted = conn.execute(
            "DELETE FROM members WHERE id = %s RETURNING id",
            (member_id,),
        ).fetchone()

    if deleted is None:
        raise HTTPException(
            status_code=404,
            detail="Member not found"
        )

    return {
        "message": "Member deleted successfully",
        "id": deleted["id"]
    }