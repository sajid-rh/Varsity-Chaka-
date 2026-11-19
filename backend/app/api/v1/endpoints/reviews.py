import logging
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import select, func, desc

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.user import User
from app.models.ride import Ride
from app.models.ride_request import RideRequest
from app.models.review import Review
from app.models.notification import Notification
from app.schemas.review import ReviewCreate, ReviewResponse

logger = logging.getLogger("varsity_chaka.reviews_endpoint")
router = APIRouter()


@router.post("", response_model=ReviewResponse, status_code=status.HTTP_201_CREATED, summary="Submit Ride Review")
def submit_review(
    rev_in: ReviewCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Submits a post-trip rating and feedback for the rider or passenger."""
    ride = db.get(Ride, rev_in.ride_id)
    if not ride:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Ride not found.")

    is_rider = (current_user.id == ride.rider_id)
    is_passenger = db.scalars(
        select(RideRequest).where(
            RideRequest.ride_id == ride.id,
            RideRequest.passenger_id == current_user.id,
            RideRequest.status.in_(["accepted", "confirmed", "started", "completed"]),
        )
    ).first() is not None

    if not (is_rider or is_passenger):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not a participant in this ride.",
        )

    if rev_in.reviewee_id == current_user.id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="You cannot review yourself.")

    if is_rider:
        # Rider reviewing passenger: reviewee must be an accepted/confirmed/started/completed passenger on this ride
        valid_passenger = db.scalars(
            select(RideRequest).where(
                RideRequest.ride_id == ride.id,
                RideRequest.passenger_id == rev_in.reviewee_id,
                RideRequest.status.in_(["accepted", "confirmed", "started", "completed"]),
            )
        ).first()
        if not valid_passenger:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Reviewee was not a confirmed passenger on this ride.",
            )
    elif is_passenger:
        # Passenger reviewing rider: reviewee must be the offering rider
        if rev_in.reviewee_id != ride.rider_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Passenger can only review the rider of this trip.",
            )

    # Prevent duplicate review for the same ride by the same reviewer
    existing = db.scalars(
        select(Review).where(
            Review.ride_id == rev_in.ride_id,
            Review.reviewer_id == current_user.id,
            Review.reviewee_id == rev_in.reviewee_id
        )
    ).first()

    if existing:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="You have already reviewed this user for this ride.")

    review = Review(
        ride_id=rev_in.ride_id,
        reviewer_id=current_user.id,
        reviewee_id=rev_in.reviewee_id,
        rating=rev_in.rating,
        comment=rev_in.comment.strip() if rev_in.comment else None,
    )
    db.add(review)

    # Recalculate target user's average rating
    target_user = db.get(User, rev_in.reviewee_id)
    if target_user:
        current_ratings = db.scalars(select(Review.rating).where(Review.reviewee_id == target_user.id)).all()
        all_ratings = list(current_ratings) + [rev_in.rating]
        target_user.rating_count = len(all_ratings)
        target_user.rating_avg = round(sum(all_ratings) / len(all_ratings), 1)

        # Notify reviewee
        notif = Notification(
            user_id=target_user.id,
            title="New Rating Received",
            message=f"{current_user.full_name} gave you a {rev_in.rating}★ rating for ride on '{ride.corridor}'.",
            type="info",
            link="#/profile",
        )
        db.add(notif)

    db.commit()
    db.refresh(review)

    return ReviewResponse(
        id=review.id,
        ride_id=review.ride_id,
        reviewer_id=review.reviewer_id,
        reviewee_id=review.reviewee_id,
        rating=review.rating,
        comment=review.comment,
        created_at=review.created_at,
        reviewer_name=current_user.full_name,
    )


@router.get("/user/{user_id}", response_model=List[ReviewResponse], summary="Get User Reviews")
def get_user_reviews(
    user_id: int,
    db: Session = Depends(get_db),
):
    """Retrieves all reviews received by a particular user."""
    reviews = db.scalars(
        select(Review)
        .where(Review.reviewee_id == user_id)
        .order_by(desc(Review.created_at))
        .limit(30)
    ).all()

    results = []
    for r in reviews:
        results.append(
            ReviewResponse(
                id=r.id,
                ride_id=r.ride_id,
                reviewer_id=r.reviewer_id,
                reviewee_id=r.reviewee_id,
                rating=r.rating,
                comment=r.comment,
                created_at=r.created_at,
                reviewer_name=r.reviewer.full_name if r.reviewer else "Verified Student",
            )
        )
    return results
