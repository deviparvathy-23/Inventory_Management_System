from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from ..database import get_db
from .. import models
from .auth import get_current_user

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])

@router.get("")
def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """Retrieve summarized statistics for dashboard widgets and charts."""
    # 1. Basic counts
    total_products = db.query(models.Product).count()
    total_categories = db.query(models.Category).count()
    total_suppliers = db.query(models.Supplier).count()

    # 2. Total inventory value: SUM(buying_price * quantity)
    # func.coalesce ensures we return 0.00 if there are no products in the database
    total_inventory_value = db.query(
        func.coalesce(func.sum(models.Product.buying_price * models.Product.quantity), 0.00)
    ).scalar()

    # 3. Low stock statistics
    low_stock_count = db.query(models.Product).filter(
        models.Product.quantity <= models.Product.min_threshold
    ).count()

    low_stock_items = db.query(models.Product).filter(
        models.Product.quantity <= models.Product.min_threshold
    ).limit(5).all()

    # 4. Recent transactions (Limit 5 for quick widget views)
    recent_purchases = db.query(models.Purchase).order_by(
        models.Purchase.purchase_date.desc()
    ).limit(5).all()

    recent_sales = db.query(models.Sale).order_by(
        models.Sale.sale_date.desc()
    ).limit(5).all()

    # Format output dictionary
    return {
        "total_products": total_products,
        "total_categories": total_categories,
        "total_suppliers": total_suppliers,
        "total_inventory_value": total_inventory_value,
        "low_stock_count": low_stock_count,
        "low_stock_items": [
            {
                "id": p.id,
                "name": p.name,
                "quantity": p.quantity,
                "min_threshold": p.min_threshold
            } for p in low_stock_items
        ],
        "recent_purchases": [
            {
                "id": pur.id,
                "product_name": pur.product.name if pur.product else "Deleted Product",
                "supplier_name": pur.supplier.name if pur.supplier else "N/A",
                "quantity": pur.quantity,
                "purchase_price": float(pur.purchase_price),
                "purchase_date": pur.purchase_date
            } for pur in recent_purchases
        ],
        "recent_sales": [
            {
                "id": s.id,
                "product_name": s.product.name if s.product else "Deleted Product",
                "quantity": s.quantity,
                "sale_price": float(s.sale_price),
                "sale_date": s.sale_date
            } for s in recent_sales
        ]
    }
