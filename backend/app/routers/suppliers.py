from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from ..database import get_db
from .. import models, schemas
from .auth import get_current_user, get_current_admin_user

router = APIRouter(prefix="/api/suppliers", tags=["Suppliers"])

@router.post("", response_model=schemas.SupplierResponse, status_code=status.HTTP_201_CREATED)
def create_supplier(
    supplier_in: schemas.SupplierCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """Create a new supplier."""
    new_supplier = models.Supplier(
        name=supplier_in.name,
        contact_person=supplier_in.contact_person,
        email=supplier_in.email,
        phone=supplier_in.phone,
        address=supplier_in.address
    )
    db.add(new_supplier)
    db.commit()
    db.refresh(new_supplier)
    return new_supplier


@router.get("", response_model=List[schemas.SupplierResponse])
def list_suppliers(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """List all suppliers."""
    return db.query(models.Supplier).all()


@router.get("/{supplier_id}", response_model=schemas.SupplierResponse)
def get_supplier(
    supplier_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """Retrieve details of a single supplier."""
    supplier = db.query(models.Supplier).filter(models.Supplier.id == supplier_id).first()
    if not supplier:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Supplier not found."
        )
    return supplier


@router.put("/{supplier_id}", response_model=schemas.SupplierResponse)
def update_supplier(
    supplier_id: int,
    supplier_in: schemas.SupplierCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """Update supplier details."""
    supplier = db.query(models.Supplier).filter(models.Supplier.id == supplier_id).first()
    if not supplier:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Supplier not found."
        )
    
    # Update fields dynamically
    supplier.name = supplier_in.name
    supplier.contact_person = supplier_in.contact_person
    supplier.email = supplier_in.email
    supplier.phone = supplier_in.phone
    supplier.address = supplier_in.address
    
    db.commit()
    db.refresh(supplier)
    return supplier


@router.delete("/{supplier_id}", status_code=status.HTTP_200_OK)
def delete_supplier(
    supplier_id: int,
    db: Session = Depends(get_db),
    current_admin: models.User = Depends(get_current_admin_user)
):
    """Delete a supplier (enforces admin checks)."""
    supplier = db.query(models.Supplier).filter(models.Supplier.id == supplier_id).first()
    if not supplier:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Supplier not found."
        )
    
    db.delete(supplier)
    db.commit()
    return {"detail": "Supplier deleted successfully."}


@router.get("/{supplier_id}/products", response_model=List[schemas.ProductResponse])
def get_supplier_products(
    supplier_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """Retrieve all products supplied by a specific supplier."""
    supplier = db.query(models.Supplier).filter(models.Supplier.id == supplier_id).first()
    if not supplier:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Supplier not found."
        )
    return supplier.products
