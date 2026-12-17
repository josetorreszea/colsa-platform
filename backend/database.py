import os
import psycopg
from psycopg.rows import dict_row

DATABASE_URL = os.getenv(
    "COLSA_DATABASE_URL",
    "dbname=colsa host=localhost port=5432"
)

def get_connection():
    return psycopg.connect(
        DATABASE_URL,
        row_factory=dict_row
    )