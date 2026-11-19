# Varsity Chaka — Task 01C Implementation Report
## Dashboard Fare Correction & Passenger Contact Privacy

**Document Version:** 1.0.0  
**Date:** November 17, 2026  
**Modules Affected:** Dashboard Frontend, Ride Requests API, Rides API, Contact Privacy Governance  
**Status:** Completed & 100% Automated Test Verified  

---

### 1. Executive Summary

During the complete 12-Phase Project Audit, two outstanding issues were prioritized for immediate remediation in Task 01C:
1. **Dashboard ৳0 Fare Display Defect:** Dashboard ride cards and upcoming trip cockpit banners displayed `৳0` because of an invalid field reference to `ride.estimated_fare`, whereas the authoritative domain model stored fuel contributions under `contribution_bdt`.
2. **Passenger Contact Privacy Exposure:** Passenger phone numbers were unconditionally exposed in public ride request responses before the trip was confirmed, violating student privacy standards.

Both issues have been fully resolved:
- **Authoritative Fare Alignment:** `Dashboard.js` now references `contribution_bdt` as the primary authoritative fare field, backed by currency-safe formatting (`৳${Number(val).toLocaleString()}`) that safely handles zero values (`৳0`) without replacing them with default fallbacks. `RideResponse` also provides `estimated_fare` as a backward-compatible alias.
- **Server-Side Contact Privacy:** Built a strict, lifecycle-aware authorization guard in `backend/app/api/v1/endpoints/ride_requests.py`. Phone numbers are masked (`017****3344`) prior to trip confirmation (`confirmed`, `started`, `completed`). Full phone numbers are revealed ONLY to the offering rider after mutual passenger confirmation, while non-participants are rejected with HTTP 403 Forbidden.
- **Verification:** 31 out of 31 backend integration tests passed (100% pass rate). Frontend production build passed cleanly in 1.12s.

---

### 2. Root Cause Analysis

#### 2.1 Dashboard ৳0 Fare Display
In `frontend/src/pages/Dashboard.js`, ride cards and active trip banners referenced `ride.estimated_fare || '0'`. Because `RideResponse` returned `contribution_bdt` (e.g. 70, 80, 100 BDT) and lacked `estimated_fare`, the expression evaluated `undefined || '0'`, constantly rendering `৳0` despite real non-zero fuel contributions existing in the database.

#### 2.2 Passenger Phone Disclosure
In `backend/app/api/v1/endpoints/ride_requests.py`, `build_request_response(req)` serialized `passenger.phone` unconditionally into `PublicPassengerInfo` without checking:
- Whether the viewer was the passenger, offering rider, or an outsider.
- The lifecycle state of the trip (`pending`, `accepted`, `confirmed`, `started`, `completed`).
As a result, a rider (or any authorized viewer) could inspect a passenger's personal phone number upon receiving a mere unvetted pending booking request.

---

### 3. Exact Files Modified

| File | Change Description |
| :--- | :--- |
| `frontend/src/pages/Dashboard.js` | Corrected fare field references to `contribution_bdt` (with `estimated_fare` fallback); added `formatFare` helper for zero-safe BDT formatting; added case-insensitive status matching for active trip banners. |
| `frontend/src/pages/MyRides.js` | Updated contact details to differentiate between protected/masked phone and confirmed direct phone. |
| `frontend/src/utils/i18n.js` | Added English and Bengali translation keys for `dash_fare_label`, `myrides_lbl_contact_protected`, and `myrides_lbl_phone`. |
| `backend/app/schemas/ride.py` | Added `estimated_fare: Optional[int] = None` to `RideResponse` for backward compatibility. |
| `backend/app/schemas/ride_request.py` | Added `is_phone_masked: bool = False` to `PublicPassengerInfo`. |
| `backend/app/api/v1/endpoints/rides.py` | Serialized `estimated_fare=ride.contribution_bdt` in `build_ride_response`. |
| `backend/app/api/v1/endpoints/ride_requests.py` | Implemented `mask_phone_number()`, `should_reveal_passenger_phone()`, `current_user` contextual serialization, `GET /ride-requests/{request_id}` with participant authorization, and `booked_rides` response alias. |
| `backend/tests/test_fare_and_privacy.py` | New comprehensive automated test suite verifying fare alignment, masking rules, confirmation reveal, and outsider rejection. |

---

### 4. Technical Implementation Details

#### 4.1 Fare Correction & Currency Formatting
In `frontend/src/pages/Dashboard.js`:
```javascript
function formatFare(amount) {
  if (amount === undefined || amount === null || amount === '') return '—';
  const num = Number(amount);
  if (isNaN(num)) return '—';
  return `৳${num.toLocaleString()}`;
}
```
- In Live Campus Rides feed:
  ```javascript
  ${formatFare(ride.contribution_bdt != null ? ride.contribution_bdt : ride.estimated_fare)}
  ```
- In Active Trip Banner:
  ```javascript
  const tripFareValue = trip.contribution_bdt != null ? trip.contribution_bdt : trip.estimated_fare;
  ...
  <span>${t('dash_fare_label') || 'Fare'}: ${formatFare(tripFareValue)}</span>
  ```
- In `backend/app/api/v1/endpoints/rides.py`:
  ```python
  estimated_fare=ride.contribution_bdt
  ```

#### 4.2 Server-Side Phone Masking & Authorization Rules
In `backend/app/api/v1/endpoints/ride_requests.py`:
```python
def mask_phone_number(phone: Optional[str]) -> Optional[str]:
    """
    Masks phone numbers for privacy protection before authorized confirmation.
    e.g. '01712345678' -> '017****5678'
         '+8801712345678' -> '+88017****5678'
    """
    if not phone:
        return None
    cleaned = str(phone).strip()
    if not cleaned:
        return None
    if len(cleaned) <= 4:
        return "****"
    if len(cleaned) <= 7:
        return cleaned[:2] + "****" + cleaned[-1:]

    if cleaned.startswith("+880"):
        prefix = cleaned[:6]
        suffix = cleaned[-4:]
        masked_len = max(3, len(cleaned) - len(prefix) - len(suffix))
        return prefix + ("*" * masked_len) + suffix

    prefix = cleaned[:3]
    suffix = cleaned[-4:]
    masked_len = max(3, len(cleaned) - len(prefix) - len(suffix))
    return prefix + ("*" * masked_len) + suffix


def should_reveal_passenger_phone(req: RideRequest, current_user: Optional[User]) -> bool:
    """
    Trip lifecycle contact authorization rules:
    1. Authenticated user is the passenger themselves -> Reveal full phone.
    2. Authenticated user is an administrator -> Reveal full phone.
    3. Authenticated user is the offering rider AND trip is confirmed/active
       ('confirmed', 'started', 'completed') -> Reveal full phone.
    4. In all other states (pending, accepted, declined, cancelled, or outsider) -> Mask.
    """
    if not current_user:
        return False
    if getattr(current_user, "role", None) in ("admin", "super_admin"):
        return True
    if current_user.id == req.passenger_id:
        return True
    ride = req.ride
    if ride and current_user.id == ride.rider_id:
        if req.status in ("confirmed", "started", "completed"):
            return True
    return False
```

#### 4.3 Endpoint Access Control & Non-Participant Rejection
Added `GET /api/v1/ride-requests/{request_id}`:
```python
@router.get("/ride-requests/{request_id}", response_model=RideRequestResponse, summary="Get Ride Request Details")
def get_ride_request_details(
    request_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    req = db.get(RideRequest, request_id)
    if not req:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Ride request not found.")

    ride = req.ride
    is_passenger = (req.passenger_id == current_user.id)
    is_rider = bool(ride and ride.rider_id == current_user.id)
    is_admin = current_user.role in ("admin", "super_admin")

    if not (is_passenger or is_rider or is_admin):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to view this ride request."
        )

    return build_request_response(req, current_user=current_user)
```

---

### 5. Automated Verification & Test Results

#### 5.1 New Dedicated Test Suite (`test_fare_and_privacy.py`)
Ran `pytest backend/tests/test_fare_and_privacy.py -v`:
- `test_mask_phone_number_utility`: PASSED (tested local, international `+880`, null, empty, short inputs).
- `test_ride_fare_contribution_and_estimated_fare_alignment`: PASSED (verified `contribution_bdt` & `estimated_fare` equivalence).
- `test_passenger_phone_masked_before_confirmation`: PASSED (verified rider sees `017****3344` in `pending` and `accepted` states; verified non-participant gets HTTP 403 Forbidden).
- `test_passenger_phone_revealed_after_confirmation`: PASSED (verified full unmasked phone revealed after `confirmed`, and through `started` and `completed` states; verified `booked_rides` alias in `GET /my-rides`).

#### 5.2 Full Backend Regression Suite
Ran `pytest backend/tests -v`:
```
======================= 31 passed, 5 warnings in 11.70s =======================
backend/tests/test_admin.py (10 tests) ......................... PASSED
backend/tests/test_api.py (6 tests) ............................ PASSED
backend/tests/test_auth.py (2 tests) ........................... PASSED
backend/tests/test_auth_security.py (7 tests) .................. PASSED
backend/tests/test_fare_and_privacy.py (4 tests) ............... PASSED
backend/tests/test_phase4.py (2 tests) ......................... PASSED
```

#### 5.3 Frontend Production Build
Ran `npm --prefix frontend run build`:
- Vite transformed 53 modules.
- Output: `dist/index.html`, `dist/assets/index-CsCe02Vx.css`, `dist/assets/index-DBQjLm2n.js`.
- Clean build in 1.12s with 0 errors.

---

### 6. Scope Compliance & Boundary Guarantees

In strict adherence to task requirements:
1. **Task 01A Auth Security:** Fully preserved and re-tested (all 7 security tests passed).
2. **Task 01B Alembic Consolidation:** Fully preserved (revision remains at `0004_sync_extended_columns`, integrity check `ok`, 0 foreign key violations).
3. **Database Schema:** Untouched. All changes implemented declaratively in schemas and service layers without schema alterations.
4. **University Management & Admin UI:** Completely unchanged.
5. **No Phase 4 or new features started:** Boundaries strictly observed.

---

### 7. Remaining Limitations

1. **Rider Phone Field:** The `PublicRiderInfo` schema currently does not provide a rider phone number. Rider communication relies on in-app notifications and passenger phone callback once confirmed.
2. **Third-Party SMS Gateway:** Contact communication uses direct telephony between confirmed students; automated SMS gateway dispatch is not yet integrated.

---

### 8. Conclusion

Task 01C is 100% complete and fully verified. In accordance with execution instructions, work has halted immediately. Awaiting user authorization for the next task.
