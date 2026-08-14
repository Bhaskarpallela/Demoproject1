from pydantic import BaseModel
from sqlalchemy import column, Integer, String, Float


class Product(BaseModel):
    id: int | None = None
    name: str
    description: str
    price: float
    quantity: int
