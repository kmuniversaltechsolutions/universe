from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from auth import require_role
from database import get_db

router = APIRouter(prefix="/api/selflearn", tags=["Self-Learn"])


class SelfLearnDomainCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    sort_order: int = 0


class SelfLearnDomainUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=2, max_length=100)
    sort_order: Optional[int] = None
    active: Optional[bool] = None


class SelfLearnCategoryCreate(BaseModel):
    domain_id: int
    parent_category_id: Optional[int] = None
    name: str = Field(..., min_length=2, max_length=100)
    slug: str = Field(..., min_length=2, max_length=120)
    sort_order: int = 0


class SelfLearnCategoryUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=2, max_length=100)
    sort_order: Optional[int] = None
    active: Optional[bool] = None


@router.get("/domains")
def list_domains(include_inactive: bool = False):
    conn = get_db()
    if include_inactive:
        rows = conn.execute(
            "SELECT * FROM selflearn_domains ORDER BY sort_order, name"
        ).fetchall()
    else:
        rows = conn.execute(
            "SELECT * FROM selflearn_domains WHERE active = 1 ORDER BY sort_order, name"
        ).fetchall()
    conn.close()
    return {"domains": [dict(r) for r in rows]}


@router.post("/domains")
def create_domain(req: SelfLearnDomainCreate, user=Depends(require_role("Admin"))):
    conn = get_db()
    try:
        cur = conn.execute(
            "INSERT INTO selflearn_domains (name, sort_order) VALUES (?, ?)",
            (req.name.strip(), req.sort_order),
        )
        conn.commit()
        dom_id = cur.lastrowid
    except Exception:
        conn.close()
        raise HTTPException(status_code=409, detail="Domain already exists")
    row = conn.execute(
        "SELECT * FROM selflearn_domains WHERE id = ?", (dom_id,)
    ).fetchone()
    conn.close()
    return {"domain": dict(row)}


@router.patch("/domains/{domain_id}")
def update_domain(
    domain_id: int, req: SelfLearnDomainUpdate, user=Depends(require_role("Admin"))
):
    conn = get_db()
    existing = conn.execute(
        "SELECT * FROM selflearn_domains WHERE id = ?", (domain_id,)
    ).fetchone()
    if not existing:
        conn.close()
        raise HTTPException(status_code=404, detail="Domain not found")

    updates = req.model_dump(exclude_unset=True)
    if "active" in updates:
        updates["active"] = int(updates["active"])
    if updates:
        set_clause = ", ".join(f"{k} = ?" for k in updates.keys())
        conn.execute(
            f"UPDATE selflearn_domains SET {set_clause} WHERE id = ?",
            [*updates.values(), domain_id],
        )
        conn.commit()
    row = conn.execute(
        "SELECT * FROM selflearn_domains WHERE id = ?", (domain_id,)
    ).fetchone()
    conn.close()
    return {"domain": dict(row)}


@router.get("/categories")
def list_categories(domain_id: Optional[int] = None, include_inactive: bool = False):
    conn = get_db()
    query = "SELECT * FROM selflearn_categories WHERE 1=1"
    params: list = []
    if not include_inactive:
        query += " AND active = 1"
    if domain_id is not None:
        query += " AND domain_id = ?"
        params.append(domain_id)
    query += " ORDER BY sort_order, name"
    rows = conn.execute(query, params).fetchall()
    conn.close()
    return {"categories": [dict(r) for r in rows]}


@router.post("/categories")
def create_category(req: SelfLearnCategoryCreate, user=Depends(require_role("Admin"))):
    conn = get_db()
    if not conn.execute(
        "SELECT id FROM selflearn_domains WHERE id = ?", (req.domain_id,)
    ).fetchone():
        conn.close()
        raise HTTPException(status_code=404, detail="Domain not found")
    try:
        cur = conn.execute(
            """
            INSERT INTO selflearn_categories (domain_id, parent_category_id, name, slug, sort_order)
            VALUES (?, ?, ?, ?, ?)
            """,
            (
                req.domain_id,
                req.parent_category_id,
                req.name.strip(),
                req.slug.strip().lower(),
                req.sort_order,
            ),
        )
        conn.commit()
        cat_id = cur.lastrowid
    except Exception:
        conn.close()
        raise HTTPException(status_code=409, detail="Category slug already exists")
    row = conn.execute(
        "SELECT * FROM selflearn_categories WHERE id = ?", (cat_id,)
    ).fetchone()
    conn.close()
    return {"category": dict(row)}


@router.patch("/categories/{category_id}")
def update_category(
    category_id: int, req: SelfLearnCategoryUpdate, user=Depends(require_role("Admin"))
):
    conn = get_db()
    existing = conn.execute(
        "SELECT * FROM selflearn_categories WHERE id = ?", (category_id,)
    ).fetchone()
    if not existing:
        conn.close()
        raise HTTPException(status_code=404, detail="Category not found")

    updates = req.model_dump(exclude_unset=True)
    if "active" in updates:
        updates["active"] = int(updates["active"])
    if updates:
        set_clause = ", ".join(f"{k} = ?" for k in updates.keys())
        conn.execute(
            f"UPDATE selflearn_categories SET {set_clause} WHERE id = ?",
            [*updates.values(), category_id],
        )
        conn.commit()
    row = conn.execute(
        "SELECT * FROM selflearn_categories WHERE id = ?", (category_id,)
    ).fetchone()
    conn.close()
    return {"category": dict(row)}
