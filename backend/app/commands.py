import click
from flask.cli import with_appcontext
from app.models.user import User
from app import db

@click.command('create-admin')
@with_appcontext
def create_admin_command():
    """Create an admin user"""
    try:
        admin = User(
            banner_id='ADMIN001',
            email='admin@pmu.edu',
            first_name='Admin',
            last_name='User',
            is_admin=True
        )
        admin.set_password('admin123')
        
        db.session.add(admin)
        db.session.commit()
        click.echo('Admin user created successfully!')
    except Exception as e:
        db.session.rollback()
        click.echo(f'Error creating admin user: {str(e)}') 