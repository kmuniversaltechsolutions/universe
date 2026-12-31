import uuid
from datetime import datetime, timedelta, timezone
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from auth import get_current_user, require_role
from database import get_db

router = APIRouter(prefix="/api/payments", tags=["Payments"])


class QRProfileCreate(BaseModel):
    name: str = Field(..., min_length=2)
    upi_id: str = Field(..., min_length=4)
    qr_image_url: str = Field(..., min_length=4)
    instructions: str = ""
    is_default: bool = False


class QRProfileUpdate(BaseModel):
    name: Optional[str] = None
    upi_id: Optional[str] = None
    qr_image_url: Optional[str] = None
    instructions: Optional[str] = None
    is_active: Optional[bool] = None
    is_default: Optional[bool] = None


class PaymentOrderCreate(BaseModel):
    course_id: int
    amount: float = Field(..., gt=0)


class PaymentProofSubmit(BaseModel):
    upi_ref_id: str = Field(..., min_length=6, max_length=64)
    screenshot_url: str = Field(..., min_length=5)


class PaymentVerifyRequest(BaseModel):
    action: str = Field(..., pattern="^(Approved|Rejected)$")
    rejection_reason: Optional[str] = None


def _expire_stale_orders(conn) -> None:
    now_iso = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S")
    conn.execute(
        """
        UPDATE payment_orders
        SET status = 'Expired', updated_at = datetime('now')
        WHERE status = 'Awaiting Payment' AND expires_at < ?
        """,
        (now_iso,),
    )


@router.get("/qr-profiles")
def list_qr_profiles(user=Depends(get_current_user)):
    conn = get_db()
    if user["role"] == "Admin":
        rows = conn.execute(
            "SELECT * FROM qr_payment_profiles ORDER BY is_default DESC, id DESC"
        ).fetchall()
    else:
        rows = conn.execute(
            "SELECT id, name, upi_id, qr_image_url, instructions, is_default FROM qr_payment_profiles WHERE is_active = 1 ORDER BY is_default DESC, id DESC"
        ).fetchall()
    conn.close()
    return {"qr_profiles": [dict(r) for r in rows]}


@router.post("/qr-profiles")
def create_qr_profile(req: QRProfileCreate, user=Depends(require_role("Admin"))):
    conn = get_db()
    if req.is_default:
        conn.execute("UPDATE qr_payment_profiles SET is_default = 0")
    cur = conn.execute(
        """
        INSERT INTO qr_payment_profiles (name, upi_id, qr_image_url, instructions, is_active, is_default, created_by)
        VALUES (?, ?, ?, ?, 1, ?, ?)
        """,
        (
            req.name.strip(),
            req.upi_id.strip(),
            req.qr_image_url.strip(),
            req.instructions,
            int(req.is_default),
            user["id"],
        ),
    )
    conn.commit()
    row = conn.execute(
        "SELECT * FROM qr_payment_profiles WHERE id = ?", (cur.lastrowid,)
    ).fetchone()
    conn.close()
    return {"qr_profile": dict(row)}


@router.patch("/qr-profiles/{profile_id}")
def update_qr_profile(
    profile_id: int, req: QRProfileUpdate, user=Depends(require_role("Admin"))
):
    conn = get_db()
    existing = conn.execute(
        "SELECT * FROM qr_payment_profiles WHERE id = ?", (profile_id,)
    ).fetchone()
    if not existing:
        conn.close()
        raise HTTPException(status_code=404, detail="QR profile not found")

    updates = req.model_dump(exclude_unset=True)
    if updates.get("is_default"):
        conn.execute("UPDATE qr_payment_profiles SET is_default = 0")
    if "is_active" in updates:
        updates["is_active"] = int(updates["is_active"])
    if "is_default" in updates:
        updates["is_default"] = int(updates["is_default"])
    if updates:
        set_clause = ", ".join(f"{k} = ?" for k in updates.keys())
        conn.execute(
            f"UPDATE qr_payment_profiles SET {set_clause} WHERE id = ?",
            [*updates.values(), profile_id],
        )
        conn.commit()
    row = conn.execute(
        "SELECT * FROM qr_payment_profiles WHERE id = ?", (profile_id,)
    ).fetchone()
    conn.close()
    return {"qr_profile": dict(row)}


@router.post("/orders")
def create_payment_order(
    req: PaymentOrderCreate, user=Depends(require_role("Student"))
):
    conn = get_db()
    course = conn.execute(
        "SELECT id, title FROM courses WHERE id = ?", (req.course_id,)
    ).fetchone()
    if not course:
        conn.close()
        raise HTTPException(status_code=404, detail="Course not found")

    qr = conn.execute(
        "SELECT * FROM qr_payment_profiles WHERE is_active = 1 ORDER BY is_default DESC, id DESC LIMIT 1"
    ).fetchone()
    if not qr:
        conn.close()
        raise HTTPException(status_code=400, detail="No active QR payment profile configured")

    order_code = f"ORD-{uuid.uuid4().hex[:10].upper()}"
    expires_at = (datetime.now(timezone.utc) + timedelta(hours=48)).strftime(
        "%Y-%m-%d %H:%M:%S"
    )
    cur = conn.execute(
        """
        INSERT INTO payment_orders (
            order_code, student_id, course_id, qr_profile_id,
            original_amount, rv_redeemed, rv_discount_inr, expected_upi_amount,
            status, expires_at
        ) VALUES (?, ?, ?, ?, ?, 0, 0, ?, 'Awaiting Payment', ?)
        """,
        (order_code, user["id"], req.course_id, qr["id"], req.amount, req.amount, expires_at),
    )
    conn.commit()
    order = conn.execute(
        "SELECT * FROM payment_orders WHERE id = ?", (cur.lastrowid,)
    ).fetchone()
    conn.close()
    return {"order": dict(order), "qr_profile": dict(qr)}


@router.get("/orders/my")
def my_payment_orders(user=Depends(require_role("Student"))):
    conn = get_db()
    _expire_stale_orders(conn)
    conn.commit()
    rows = conn.execute(
        """
        SELECT o.*, c.title AS course_title, q.name AS qr_name, q.upi_id
        FROM payment_orders o
        JOIN courses c ON c.id = o.course_id
        LEFT JOIN qr_payment_profiles q ON q.id = o.qr_profile_id
        WHERE o.student_id = ?
        ORDER BY o.id DESC
        """,
        (user["id"],),
    ).fetchall()
    conn.close()
    return {"orders": [dict(r) for r in rows]}


@router.post("/orders/{order_id}/submit")
def submit_payment_proof(
    order_id: int,
    req: PaymentProofSubmit,
    user=Depends(require_role("Student")),
):
    conn = get_db()
    _expire_stale_orders(conn)
    order = conn.execute(
        "SELECT * FROM payment_orders WHERE id = ? AND student_id = ?",
        (order_id, user["id"]),
    ).fetchone()
    if not order:
        conn.close()
        raise HTTPException(status_code=404, detail="Payment order not found")
    if order["status"] not in ("Awaiting Payment", "Rejected", "Resubmission Required"):
        conn.close()
        raise HTTPException(
            status_code=400,
            detail=f"Cannot submit proof for order in status '{order['status']}'",
        )

    upi_ref = req.upi_ref_id.strip()
    dup = conn.execute(
        "SELECT id FROM payment_submissions WHERE upi_ref_id = ?", (upi_ref,)
    ).fetchone()
    if dup:
        conn.close()
        raise HTTPException(
            status_code=409,
            detail="Duplicate UPI reference ID. This reference has already been submitted.",
        )

    conn.execute(
        """
        INSERT INTO payment_submissions (order_id, upi_ref_id, screenshot_url, action_status)
        VALUES (?, ?, ?, 'Pending')
        """,
        (order_id, upi_ref, req.screenshot_url.strip()),
    )
    conn.execute(
        "UPDATE payment_orders SET status = 'Pending Verification', updated_at = datetime('now') WHERE id = ?",
        (order_id,),
    )
    conn.commit()
    conn.close()
    return {"message": "Payment proof submitted", "status": "Pending Verification"}


@router.get("/orders")
def list_all_orders(
    status: Optional[str] = None, user=Depends(require_role("Admin"))
):
    conn = get_db()
    _expire_stale_orders(conn)
    conn.commit()
    query = """
        SELECT o.*, u.name AS student_name, u.email AS student_email,
               c.title AS course_title, q.name AS qr_name
        FROM payment_orders o
        JOIN users u ON u.id = o.student_id
        JOIN courses c ON c.id = o.course_id
        LEFT JOIN qr_payment_profiles q ON q.id = o.qr_profile_id
        WHERE 1=1
    """
    params: list = []
    if status:
        query += " AND o.status = ?"
        params.append(status)
    query += " ORDER BY o.id DESC"
    rows = conn.execute(query, params).fetchall()
    conn.close()
    return {"orders": [dict(r) for r in rows]}


@router.post("/orders/{order_id}/verify")
def verify_payment_order(
    order_id: int,
    req: PaymentVerifyRequest,
    user=Depends(require_role("Admin")),
):
    conn = get_db()
    order = conn.execute(
        "SELECT * FROM payment_orders WHERE id = ?", (order_id,)
    ).fetchone()
    if not order:
        conn.close()
        raise HTTPException(status_code=404, detail="Payment order not found")
    if order["status"] != "Pending Verification":
        conn.close()
        raise HTTPException(
            status_code=400, detail="Order is not pending verification"
        )
    if req.action == "Rejected" and not (req.rejection_reason and req.rejection_reason.strip()):
        conn.close()
        raise HTTPException(
            status_code=400, detail="Rejection reason is mandatory when rejecting"
        )

    conn.execute(
        """
        UPDATE payment_submissions
        SET action_status = ?, verified_by = ?, verified_at = datetime('now'), rejection_reason = ?
        WHERE id = (SELECT id FROM payment_submissions WHERE order_id = ? ORDER BY id DESC LIMIT 1)
        """,
        (req.action, user["id"], req.rejection_reason, order_id),
    )
    conn.execute(
        "UPDATE payment_orders SET status = ?, updated_at = datetime('now') WHERE id = ?",
        (req.action, order_id),
    )
    conn.commit()
    conn.close()
    return {"message": f"Payment {req.action.lower()}", "status": req.action}
