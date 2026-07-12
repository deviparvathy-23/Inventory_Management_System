from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, cast, Date
from typing import List

from ..database import get_db
from .. import models
from .auth import get_current_user

router = APIRouter(prefix="/api/reports", tags=["Reports"])

@router.get("/sales")
def get_sales_report(
    period: str = Query("daily", description="Aggregation frequency: 'daily' or 'monthly'"),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """Generate aggregate sales charts. Returns quantity sold and revenue grouped by date intervals."""
    if period.lower() == "monthly":
        # Group by month using date_trunc (PostgreSQL native)
        sales_query = db.query(
            func.date_trunc('month', models.Sale.sale_date).label('date_group'),
            func.sum(models.Sale.quantity).label('total_qty'),
            func.sum(models.Sale.quantity * models.Sale.sale_price).label('total_revenue')
        ).group_by('date_group').order_by('date_group').all()
    else:
        # Default: daily. Cast sale_date timestamp directly to standard SQL Date
        sales_query = db.query(
            func.cast(models.Sale.sale_date, Date).label('date_group'),
            func.sum(models.Sale.quantity).label('total_qty'),
            func.sum(models.Sale.quantity * models.Sale.sale_price).label('total_revenue')
        ).group_by('date_group').order_by('date_group').all()

    # Format result rows into clean JSON
    result = []
    for row in sales_query:
        if row.date_group is None:
            continue
        # Extract string representation
        # daily row.date_group is a date object, monthly row.date_group is a datetime object
        label = row.date_group.strftime("%Y-%m-%d") if hasattr(row.date_group, 'strftime') else str(row.date_group)
        if period.lower() == "monthly" and hasattr(row.date_group, 'strftime'):
            label = row.date_group.strftime("%Y-%m")
            
        result.append({
            "label": label,
            "total_quantity": int(row.total_qty or 0),
            "total_revenue": float(row.total_revenue or 0)
        })
    return result


@router.get("/profit-summary")
def get_profit_summary(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """
    Generate Profit/Loss statement.
    Net Profit = Gross Sales Revenue - Cost of Goods Sold (COGS)
    COGS = Sale Quantity * Product Buying Price (Original stock asset value cost)
    """
    summary = db.query(
        func.coalesce(func.sum(models.Sale.quantity * models.Sale.sale_price), 0.00).label('revenue'),
        func.coalesce(func.sum(models.Sale.quantity * models.Product.buying_price), 0.00).label('cogs')
    ).join(models.Product, models.Sale.product_id == models.Product.id).first()

    revenue = float(summary.revenue)
    cogs = float(summary.cogs)
    net_profit = revenue - cogs
    profit_margin = (net_profit / revenue) * 100 if revenue > 0 else 0.0

    return {
        "total_revenue": revenue,
        "total_cogs": cogs,
        "net_profit": net_profit,
        "profit_margin_percent": round(profit_margin, 2)
    }


@router.get("/inventory")
def get_inventory_report(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """Generate reports of product metrics grouped by categories."""
    report_rows = db.query(
        models.Category.name.label('category_name'),
        func.count(models.Product.id).label('product_count'),
        func.coalesce(func.sum(models.Product.quantity), 0).label('total_stock'),
        func.coalesce(func.sum(models.Product.quantity * models.Product.buying_price), 0.00).label('valuation')
    ).join(models.Product, models.Category.id == models.Product.category_id, isouter=True) \
     .group_by(models.Category.id, models.Category.name).all()

    return [
        {
            "category": row.category_name if row.category_name else "Uncategorized",
            "product_count": int(row.product_count),
            "total_stock": int(row.total_stock),
            "valuation": float(row.valuation)
        } for row in report_rows
    ]
