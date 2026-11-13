from typing import List, Optional
from sqlalchemy.orm import Session
from sqlalchemy import select
from app.models.university import University
from app.schemas.university import UniversityCreate


class UniversityService:
    @staticmethod
    def get_all(db: Session, active_only: bool = True) -> List[University]:
        """Fetch all universities, optionally filtering by active status."""
        query = select(University)
        if active_only:
            query = query.where(University.is_active.is_(True))
        query = query.order_by(University.name.asc())
        return list(db.scalars(query).all())

    @staticmethod
    def get_by_slug(db: Session, slug: str) -> Optional[University]:
        """Fetch a single university by its unique slug."""
        query = select(University).where(University.slug == slug.lower().strip())
        return db.scalars(query).first()

    @staticmethod
    def get_by_id(db: Session, university_id: int) -> Optional[University]:
        """Fetch a single university by ID."""
        return db.get(University, university_id)

    @staticmethod
    def create(db: Session, university_in: UniversityCreate) -> University:
        """Create a new university."""
        db_obj = University(
            name=university_in.name.strip(),
            slug=university_in.slug.lower().strip(),
            email_domain=university_in.email_domain.lower().strip(),
            logo_url=university_in.logo_url,
            primary_color=university_in.primary_color,
            is_active=university_in.is_active,
        )
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

