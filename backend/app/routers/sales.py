from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from ..database import get_db
from .. import models, schemas
from .auth import get_current_user

router = APIRouter(prefix="/api/sales", tags=["Sales"])

@router.post("", response_model=schemas.SaleResponse, status_code=status.HTTP_201_CREATED)
def create_sale(
    sale_in: schemas.SaleCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """Record a product sale, validate stock availability, and automatically decrement product quantity."""
    # 1. Fetch the product
    product = db.query(models.Product).filter(models.Product.id == sale_in.product_id).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found."
        )

    # 2. Prevent selling more items than currently available
    if product.quantity < sale_in.quantity:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Insufficient stock. Available stock: {product.quantity}, requested: {sale_in.quantity}."
        )

    # 3. Create the sale log entry
    new_sale = models.Sale(
        product_id=sale_in.product_id,
        quantity=sale_in.quantity,
        sale_price=sale_in.sale_price
    )

    # 4. Automatically adjust stock quantity of the product
    product.quantity -= sale_in.quantity

    db.add(new_sale)
    db.commit()  # Atomically saves both the sale log and the product stock decrement
    db.refresh(new_sale)
    return new_sale


@router.get("", response_model=List[schemas.SaleResponse])
def list_sales(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """List all recorded sales, ordered by date (newest first)."""
    return db.query(models.Sale).order_by(models.Sale.sale_date.desc()).all()
