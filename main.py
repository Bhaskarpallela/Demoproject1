from fastapi import FastAPI
from fastapi import Depends
from models import Product
from fastapi.middleware.cors import CORSMiddleware
from database import Session
from database import engine
import database_models
import sqlalchemy
from sqlalchemy import func

database_models.Base.metadata.create_all(bind=engine)

app = FastAPI()

app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:5173"], allow_methods=["*"], allow_headers=["*"])

products = [
    Product(id=1, name="Phone", description="A smartphone", price=699.99, quantity=50),
    Product(id=2, name="Laptop", description="A powerful laptop", price=999.99, quantity=30),
    Product(id=3, name="Pen", description="A blue ink pen", price=1.99, quantity=100),
    Product(id=4, name="Table", description="A wooden table", price=199.99, quantity=20),
   ]

def db_init():
    db = Session()
    try:
        count = db.query(database_models.Product).count()
        if count == 0:
            items = [database_models.Product(**product.model_dump()) for product in products]
            db.add_all(items)
            try:
                db.commit()
            except sqlalchemy.exc.IntegrityError:
                db.rollback()
    finally:
        db.close()

def get_db():
    db=Session()
    try:
        yield db
    finally:
        db.close()

db_init()
@app.get("/")
def Greet():
    return "welcome to fastapi application"

@app.get("/products")
def get_all_products(db:Session=Depends(get_db)):
    Products_all=db.query(database_models.Product).all()
    return Products_all


@app.get("/product/{id}")
def get_product_by_id(id:int, db:Session=Depends(get_db)):
    product = db.query(database_models.Product).filter(database_models.Product.id == id).first()
    if product:
        return product
    else:
        return "product not found"
    
@app.post("/product")
def create_product(product: Product,db:Session=Depends(get_db)):
    max_id = db.query(func.max(database_models.Product.id)).scalar()
    product.id = max_id + 1 
    db.add(database_models.Product(**product.model_dump()))
    db.commit()

    return product


@app.put("/product/{id}")
def update_product(id: int, updated_product: Product,db:Session=Depends(get_db)):
    db_product = db.query(database_models.Product).filter(database_models.Product.id == id).first()
    if db_product:
        db_product.name = updated_product.name
        db_product.description = updated_product.description        
        db_product.price = updated_product.price
        db_product.quantity = updated_product.quantity
        
        db.commit()
        return {"message": "Product updated successfully"}
    else:
        return {"message": "Product not found"}
    
@app.delete("/product_delete/{id}")
def delete_product(id: int,db:Session=Depends(get_db)):
    product = db.query(database_models.Product).filter(database_models.Product.id == id).first()
    if product:
        db.delete(product)
        db.commit()
        return {"message": "Product deleted successfully"}
    else:
        return {"message": "Product not found"}
    
    