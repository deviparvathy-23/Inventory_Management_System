from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc, asc
from pydantic import BaseModel
from typing import List, Optional
from decimal import Decimal

from ..database import get_db
from .. import models, schemas
from .auth import get_current_user, get_current_admin_user

router = APIRouter(prefix="/api/products", tags=["Products"])

# Pagination wrapper schema
class ProductListResponse(BaseModel):
    total: int
    products: List[schemas.ProductResponse]


@router.post("", response_model=schemas.ProductResponse, status_code=status.HTTP_201_CREATED)
def create_product(
    product_in: schemas.ProductCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """Create a new product. Validates category and supplier existence."""
    # Validate category exists if provided
    if product_in.category_id is not None:
        cat = db.query(models.Category).filter(models.Category.id == product_in.category_id).first()
        if not cat:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Selected category does not exist."
            )
            
    # Validate supplier exists if provided
    if product_in.supplier_id is not None:
        sup = db.query(models.Supplier).filter(models.Supplier.id == product_in.supplier_id).first()
        if not sup:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Selected supplier does not exist."
            )

    new_product = models.Product(
        name=product_in.name,
        description=product_in.description,
        category_id=product_in.category_id,
        buying_price=product_in.buying_price,
        selling_price=product_in.selling_price,
        quantity=product_in.quantity,
        min_threshold=product_in.min_threshold,
        supplier_id=product_in.supplier_id
    )
    db.add(new_product)
    db.commit()
    db.refresh(new_product)
    return new_product


@router.get("", response_model=ProductListResponse)
def list_products(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
    search: Optional[str] = Query(None, description="Search products by name"),
    category_id: Optional[int] = Query(None, description="Filter products by category ID"),
    supplier_id: Optional[int] = Query(None, description="Filter products by supplier ID"),
    low_stock: Optional[bool] = Query(None, description="Filter products that are low in stock"),
    out_of_stock: Optional[bool] = Query(None, description="Filter products that are out of stock"),
    sort_by: str = Query("name", description="Field to sort by (name, quantity, buying_price, selling_price, created_at)"),
    sort_order: str = Query("asc", description="Sort order (asc, desc)"),
    skip: int = Query(0, ge=0, description="Number of items to skip"),
    limit: int = Query(10, ge=1, le=100, description="Max number of items to return")
):
    """Retrieve products with advanced search, filters, pagination, and sorting."""
    query = db.query(models.Product)

    # Apply search filter
    if search:
        query = query.filter(models.Product.name.ilike(f"%{search}%"))

    # Apply category filter
    if category_id is not None:
        query = query.filter(models.Product.category_id == category_id)

    # Apply supplier filter
    if supplier_id is not None:
        query = query.filter(models.Product.supplier_id == supplier_id)

    # Apply low stock filter (quantity <= min_threshold)
    if low_stock is True:
        query = query.filter(models.Product.quantity <= models.Product.min_threshold)

    # Apply out of stock filter (quantity = 0)
    if out_of_stock is True:
        query = query.filter(models.Product.quantity == 0)

    # Get total count before pagination
    total_count = query.count()

    # Determine sort order
    sort_attr = getattr(models.Product, sort_by, models.Product.name)
    if sort_order.lower() == "desc":
        query = query.order_by(desc(sort_attr))
    else:
        query = query.order_by(asc(sort_attr))

    # Apply pagination
    products = query.offset(skip).limit(limit).all()

    return {
        "total": total_count,
        "products": products
    }


@router.get("/{product_id}", response_model=schemas.ProductResponse)
def get_product(
    product_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """Retrieve a single product."""
    product = db.query(models.Product).filter(models.Product.id == product_id).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found."
        )
    return product


@router.put("/{product_id}", response_model=schemas.ProductResponse)
def update_product(
    product_id: int,
    product_in: schemas.ProductUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """Update details of an existing product. Validates category/supplier relations."""
    product = db.query(models.Product).filter(models.Product.id == product_id).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found."
        )

    # Validate category exists if updated
    if product_in.category_id is not None:
        cat = db.query(models.Category).filter(models.Category.id == product_in.category_id).first()
        if not cat:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Selected category does not exist."
            )
            
    # Validate supplier exists if updated
    if product_in.supplier_id is not None:
        sup = db.query(models.Supplier).filter(models.Supplier.id == product_in.supplier_id).first()
        if not sup:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Selected supplier does not exist."
            )

    # Update product fields dynamically if they are passed in the request
    update_data = product_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(product, field, value)

    db.commit()
    db.refresh(product)
    return product


@router.delete("/{product_id}", status_code=status.HTTP_200_OK)
def delete_product(
    product_id: int,
    db: Session = Depends(get_db),
    current_admin: models.User = Depends(get_current_admin_user)
):
    """Delete a product. Restricted to Admin."""
    product = db.query(models.Product).filter(models.Product.id == product_id).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found."
        )
    
    db.delete(product)
    db.commit()
    return {"detail": "Product deleted successfully."}
