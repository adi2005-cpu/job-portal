"""
Run once to create the first admin account:
    python create_admin.py
"""
from app import app
from models import db, User

with app.app_context():
    email = input("Admin email: ").strip().lower()
    if User.query.filter_by(email=email).first():
        print("A user with that email already exists.")
    else:
        name = input("Admin name: ").strip()
        password = input("Admin password: ").strip()
        admin = User(name=name, email=email, role="admin")
        admin.set_password(password)
        db.session.add(admin)
        db.session.commit()
        print(f"Admin account created for {email}")
