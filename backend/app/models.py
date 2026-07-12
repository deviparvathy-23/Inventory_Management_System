from sqlalchemy import Column, Integer, String, Text, DECIMAL, ForeignKey, DateTime, CheckConstraint
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from .database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, nullable=False, index=True)
    email = Column(String(100), unique=True, nullable=False, index=True)
    hashed_password = Column(String(255), nullable=False)
    full_name = Column(String(100), nullable=False)
    role = Column(String(20), nullable=False, default="staff")
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    __table_args__ = (
        CheckConstraint("role IN ('admin', 'staff')", name="chk_user_role"),
    )


class Category(Base):
    __tablename__ = "categories"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False)
    description = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    # Relationships
    products = relationship("Product", back_populates="category", cascade="all, delete-orphan")


class Supplier(Base):
    __tablename__ = "suppliers"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(150), nullable=False)
    contact_person = Column(String(100), nullable=True)
    email = Column(String(100), nullable=True)
    phone = Column(String(20), nullable=True)
    address = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    # Relationships
    products = relationship("Product", back_populates="supplier")
    purchases = relationship("Purchase", back_populates="supplier")


class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(150), nullable=False, index=True)
    description = Column(Text, nullable=True)
    category_id = Column(Integer, ForeignKey("categories.id", ondelete="SET NULL"), nullable=True)
    buying_price = Column(DECIMAL(10, 2), nullable=False, default=0.00)
    selling_price = Column(DECIMAL(10, 2), nullable=False, default=0.00)
    quantity = Column(Integer, nullable=False, default=0)
    min_threshold = Column(Integer, nullable=False, default=5)
    supplier_id = Column(Integer, ForeignKey("suppliers.id", ondelete="SET NULL"), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    # Relationships
    category = relationship("Category", back_populates="products")
    supplier = relationship("Supplier", back_populates="products")
    purchases = relationship("Purchase", back_populates="product", cascade="all, delete")
    sales = relationship("Sale", back_populates="product", cascade="all, delete")

    __table_args__ = (
        CheckConstraint("buying_price >= 0", name="chk_buying_price"),
        CheckConstraint("selling_price >= 0", name="chk_selling_price"),
        CheckConstraint("quantity >= 0", name="chk_quantity"),
        CheckConstraint("min_threshold >= 0", name="chk_min_threshold"),
    )


class Purchase(Base):
    __tablename__ = "purchases"

    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id", ondelete="CASCADE"), nullable=False)
    supplier_id = Column(Integer, ForeignKey("suppliers.id", ondelete="SET NULL"), nullable=True)
    quantity = Column(Integer, nullable=False)
    purchase_price = Column(DECIMAL(10, 2), nullable=False)
    purchase_date = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    # Relationships
    product = relationship("Product", back_populates="purchases")
    supplier = relationship("Supplier", back_populates="purchases")

    __table_args__ = (
        CheckConstraint("quantity > 0", name="chk_purchase_quantity"),
        CheckConstraint("purchase_price >= 0", name="chk_purchase_price"),
    )


class Sale(Base):
    __tablename__ = "sales"

    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id", ondelete="CASCADE"), nullable=False)
    quantity = Column(Integer, nullable=False)
    sale_price = Column(DECIMAL(10, 2), nullable=False)
    sale_date = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    # Relationships
    product = relationship("Product", back_populates="sales")

    __table_args__ = (
        CheckConstraint("quantity > 0", name="chk_sale_quantity"),
        CheckConstraint("sale_price >= 0", name="chk_sale_price"),
    )
