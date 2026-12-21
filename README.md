# COLSA Platform 🇨🇴

A full-stack web application designed to centralize membership,
event management, registrations, and financial tracking for the
Colombian Student Association at Texas A&M University.

## Overview

COLSA Platform addresses the organizational challenges of managing
a student association through messaging applications and manual
record-keeping.

The platform provides a centralized system where students can
discover events and register their attendance, while organization
officers can manage members, monitor registrations, and track
event-related revenue.

Built as an independent full-stack software engineering project
inspired by the operational needs of a real student organization.

## Features

### Member Management

- Member registration and directory
- Real-time member search
- Member information updates
- Unique email validation
- Member, officer, and administrator role labels

### Event Management

- Create, retrieve, update, and delete events
- Event scheduling with timezone-aware timestamps
- Configurable ticket pricing and capacity
- Dynamic event cards and illustrations
- Interactive event registration

### RSVP System

- Event registration and cancellation
- Duplicate registration prevention
- Capacity enforcement during registration
- Reactivation of cancelled registrations
- Registration history
- Live registration counts after dashboard refresh

### Financial Management

- Manual payment tracking for Zelle, Venmo, and cash
- Payment confirmation and rejection
- Transaction history
- Event-specific financial summaries
- Revenue breakdown by ticket and food sales
- Separation of pending and confirmed revenue

## Technology Stack

| Technology | Purpose |
|---|---|
| React | Component-based user interface |
| TypeScript | Frontend type safety |
| Tailwind CSS | Responsive styling |
| Vite | Frontend development and build tooling |
| Python | Backend application logic |
| FastAPI | REST API development |
| PostgreSQL | Relational database |
| Psycopg 3 | Database connectivity |
| Pydantic | Request validation |
| Git & GitHub | Version control and feature development |

## System Architecture

```mermaid
flowchart TD
    A[Students and Officers] --> B[React and TypeScript]
    B -->|HTTP / JSON| C[FastAPI REST API]
    C --> D[Member Management]
    C --> E[Event Management]
    C --> F[Registration Management]
    C --> G[Payment Management]
    D --> H[(PostgreSQL)]
    E --> H
    F --> H
    G --> H
```

The application follows a client-server architecture with a
separation between frontend components, backend business logic,
and persistent database storage.

## Database Design

```mermaid
erDiagram
    MEMBERS ||--o{ REGISTRATIONS : registers
    EVENTS ||--o{ REGISTRATIONS : receives
    MEMBERS o|--o{ PAYMENTS : makes
    EVENTS ||--o{ PAYMENTS : generates
    MEMBERS o|--o{ EVENTS : creates

    MEMBERS {
        int id PK
        string name
        string email UK
        string role
    }

    EVENTS {
        int id PK
        string name
        string description
        string location
        timestamp starts_at
        decimal ticket_price
        int capacity
        int created_by FK
        timestamp created_at
    }

    REGISTRATIONS {
        int id PK
        int member_id FK
        int event_id FK
        string status
        timestamp registered_at
    }

    PAYMENTS {
        int id PK
        int event_id FK
        int member_id FK
        decimal amount
        string payment_method
        string category
        string status
        timestamp created_at
        timestamp confirmed_at
    }
```

## Engineering Decisions

### Preventing Event Overbooking

Registration requests acquire a PostgreSQL row-level lock
using `SELECT FOR UPDATE` before checking event capacity.

This serializes competing registration requests for the same
event and helps prevent concurrent requests from claiming
the last available spot.

### Preventing Duplicate Registrations

A composite uniqueness constraint on member and event IDs
prevents duplicate registration records.

PostgreSQL's `ON CONFLICT` clause allows previously cancelled
registrations to be reactivated without creating additional rows.

### Financial Data Integrity

Payment amounts are stored using PostgreSQL's `NUMERIC` type
and validated with Python's Decimal type.

Revenue calculations include confirmed transactions only.
Pending and rejected transactions are excluded from confirmed
revenue totals.

### Database Security

Parameterized SQL queries are used to separate user-provided
values from SQL statements.

Database constraints and Pydantic validation provide additional
layers of input validation.

## REST API

### Members

| Method | Endpoint | Description |
|---|---|---|
| GET | `/members` | Retrieve all members |
| POST | `/members` | Register a member |
| GET | `/members/count` | Count members |
| GET | `/members/{id}` | Retrieve a member |
| PUT | `/members/{id}` | Update a member |
| DELETE | `/members/{id}` | Delete a member |

### Events

| Method | Endpoint | Description |
|---|---|---|
| GET | `/events` | Retrieve events |
| POST | `/events` | Create an event |
| GET | `/events/{id}` | Retrieve an event |
| PUT | `/events/{id}` | Update an event |
| DELETE | `/events/{id}` | Delete an event |

### Registrations

| Method | Endpoint | Description |
|---|---|---|
| GET | `/events/{id}/registrations` | Retrieve registrations |
| POST | `/events/{id}/registrations` | Register a member |
| PATCH | `/events/{id}/registrations/{member_id}/cancel` | Cancel registration |

### Payments

| Method | Endpoint | Description |
|---|---|---|
| GET | `/events/{id}/payments` | Retrieve payment history |
| POST | `/events/{id}/payments` | Record payment |
| GET | `/events/{id}/payments/summary` | Retrieve financial summary |
| PATCH | `/events/{id}/payments/{payment_id}/confirm` | Confirm payment |
| PATCH | `/events/{id}/payments/{payment_id}/reject` | Reject payment |

## Project Structure

```text
colsa-platform/
├── backend/
│   ├── migrations/
│   │   ├── 001_create_members.sql
│   │   ├── 002_create_events.sql
│   │   ├── 003_create_registrations.sql
│   │   └── 004_create_payments.sql
│   ├── database.py
│   ├── main.py
│   ├── members.py
│   ├── events.py
│   ├── registrations.py
│   └── payments.py
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── App.tsx
│   │   ├── Community.tsx
│   │   ├── CreateEvent.tsx
│   │   ├── Dashboard.tsx
│   │   ├── EventCard.tsx
│   │   ├── Footer.tsx
│   │   ├── Landscape.tsx
│   │   ├── Members.tsx
│   │   ├── Navbar.tsx
│   │   └── RSVPButton.tsx
│   ├── package.json
│   └── vite.config.ts
└── README.md
```

## Local Development

### Prerequisites

- Python 3.10+
- Node.js compatible with Vite 8
- npm
- PostgreSQL
- Git

### Clone the repository

```bash
git clone https://github.com/josetorreszea/colsa-platform.git
cd colsa-platform
```

### Backend setup

```bash
cd backend

python3 -m venv .venv

source .venv/bin/activate

python -m pip install "fastapi[standard]" "psycopg[binary]" "pydantic[email]"
```

Ensure PostgreSQL is running and configure the connection
settings in `backend/database.py` for your local environment.

### Database setup

For a new local database, run the migrations in order.

```bash
createdb colsa

psql -d colsa -v ON_ERROR_STOP=1 -f migrations/001_create_members.sql
psql -d colsa -v ON_ERROR_STOP=1 -f migrations/002_create_events.sql
psql -d colsa -v ON_ERROR_STOP=1 -f migrations/003_create_registrations.sql
psql -d colsa -v ON_ERROR_STOP=1 -f migrations/004_create_payments.sql
```

### Start the backend

```bash
fastapi dev main.py
```

API documentation is available at:

http://127.0.0.1:8000/docs

### Start the frontend

Open a separate terminal from the repository root.

```bash
cd frontend
npm ci
npm run dev
```

The frontend is available at:

http://localhost:5173

### Production build

```bash
npm run build
```

## Testing and Validation

Manual testing has covered:

- Member registration
- Event creation, editing, and deletion
- RSVP registration and cancellation
- Event capacity handling
- Payment confirmation and rejection
- Financial revenue calculations
- Frontend and backend integration
- TypeScript compilation and production builds

## Current Status

The application is a functional MVP under active development
and is intended for local demonstrations using sample data.

Authentication and server-side authorization are pending.
Payment functionality records manually verified transactions
and does not process or transfer funds.

## Roadmap

- [ ] Authentication and role-based access control
- [ ] Automated unit and integration tests
- [ ] Event attendance check-in
- [ ] Interactive financial analytics
- [ ] Secure production deployment
- [ ] Continuous integration with GitHub Actions

## Author

**Jose Zea**

Computer Science Student  
Texas A&M University

[GitHub](https://github.com/josetorreszea)