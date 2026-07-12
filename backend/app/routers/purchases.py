from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from ..database import get_db
from .. import models, schemas
from .auth import get_current_user

router = APIRouter(prefix="/api/purchases", tags=["Purchases"])

@router.post("", response_model=schemas.PurchaseResponse, status_code=status.HTTP_201_CREATED)
def create_purchase(
    purchase_in: schemas.PurchaseCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """Record a product purchase and automatically increment the product's stock levels."""
    # 1. Retrieve the product and lock/verify its existence
    product = db.query(models.Product).filter(models.Product.id == purchase_in.product_id).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found."
        )

    # 2. Retrieve and verify the supplier if one is provided
    if purchase_in.supplier_id is not None:
        supplier = db.query(models.Supplier).filter(models.Supplier.id == purchase_in.supplier_id).first()
        if not supplier:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Supplier not found."
            )

    # 3. Create the purchase log entry
    new_purchase = models.Purchase(
        product_id=purchase_in.product_id,
        supplier_id=purchase_in.supplier_id,
        quantity=purchase_in.quantity,
        purchase_price=purchase_in.purchase_price
    )

    # 4. Automatically adjust stock quantity of the product
    product.quantity += purchase_in.quantity

    db.add(new_purchase)
    db.commit()  # Atomically saves both the purchase log and the product stock increment
    db.refresh(new_purchase)
    return new_purchase


@router.get("", response_model=List[schemas.PurchaseResponse])
def list_purchases(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """List all recorded purchases, ordered by date (newest first)."""
    return db.query(models.Purchase).order_by(models.Purchase.purchase_date.desc()).all()
