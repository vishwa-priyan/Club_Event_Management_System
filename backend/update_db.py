from sqlalchemy import text
from db.database import engine, Base
from db.models import Venue, Event, User, Club, Document # Import models to register on Base

def update():
    # Make sure all tables (like venues) are created if they don't exist
    Base.metadata.create_all(bind=engine)
    
    with engine.connect() as conn:
        print("Updating database schema...")
        conn.execute(text("ALTER TABLE clubs ADD COLUMN IF NOT EXISTS logo_path VARCHAR;"))
        conn.execute(text("ALTER TABLE clubs ADD COLUMN IF NOT EXISTS college_logo_path VARCHAR;"))
        
        conn.execute(text("ALTER TABLE events ADD COLUMN IF NOT EXISTS generated_whatsapp_report TEXT;"))
        conn.execute(text("ALTER TABLE events ADD COLUMN IF NOT EXISTS generated_permission_letter TEXT;"))
        conn.execute(text("ALTER TABLE events ADD COLUMN IF NOT EXISTS generated_circular TEXT;"))
        
        conn.execute(text("ALTER TABLE events ADD COLUMN IF NOT EXISTS venue_id INTEGER;"))
        conn.commit()
        print("Done!")

if __name__ == "__main__":
    update()

