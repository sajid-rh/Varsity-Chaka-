import logging
from sqlalchemy.orm import Session
from sqlalchemy import select
from app.db.base import Base
from app.db.session import engine, SessionLocal
from app.models.university import University

logger = logging.getLogger(__name__)


INITIAL_UNIVERSITIES = [
    {
        "name": "Daffodil International University",
        "slug": "diu",
        "email_domain": "diu.edu.bd",
        "logo_url": "/assets/images/universities/diu-logo.svg",
        "primary_color": "#16a34a",
        "is_active": True,
    }
]


def init_db(db: Session = None) -> None:
    """
    Initializes database tables and seeds the first university tenant (DIU).
    Safe to run repeatedly (idempotent).
    """
    # Ensure tables are created if running directly without alembic in dev
    Base.metadata.create_all(bind=engine)

    close_session = False
    if db is None:
        db = SessionLocal()
        close_session = True

    try:
        for u_data in INITIAL_UNIVERSITIES:
            existing = db.scalars(
                select(University).where(University.slug == u_data["slug"])
            ).first()

            if not existing:
                logger.info("Seeding initial university: %s (%s)", u_data["name"], u_data["slug"])
                university = University(
                    name=u_data["name"],
                    slug=u_data["slug"],
                    email_domain=u_data["email_domain"],
                    logo_url=u_data["logo_url"],
                    primary_color=u_data["primary_color"],
                    is_active=u_data["is_active"],
                )
                db.add(university)
                db.commit()
                logger.info("Successfully seeded university: %s", u_data["slug"])
            else:
                logger.info("University '%s' already exists in database.", u_data["slug"])
    except Exception as e:
        logger.error("Error during database initialization: %s", e)
        db.rollback()
        raise
    finally:
        if close_session:
            db.close()


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    logger.info("Running manual database initialization and seeding...")
    init_db()
    logger.info("Initialization completed successfully.")

