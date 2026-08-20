from app import db
from datetime import datetime

class Section(db.Model):
    __tablename__ = 'sections'
    
    id = db.Column(db.Integer, primary_key=True)
    course_id = db.Column(db.Integer, db.ForeignKey('courses.id'), nullable=False)
    section_number = db.Column(db.String(10), nullable=False)
    instructor = db.Column(db.String(100))
    room = db.Column(db.String(50))
    start_time = db.Column(db.Time, nullable=False)
    end_time = db.Column(db.Time, nullable=False)
    days = db.Column(db.String(20), nullable=False)  # e.g., "MWF" or "TR"
    capacity = db.Column(db.Integer, nullable=False)
    enrolled = db.Column(db.Integer, default=0)
    waitlist_count = db.Column(db.Integer, default=0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    course = db.relationship('Course', backref='sections')
    registrations = db.relationship('Registration', backref='section', lazy='dynamic')
    
    def to_dict(self):
        return {
            'id': self.id,
            'course_id': self.course_id,
            'section_number': self.section_number,
            'instructor': self.instructor,
            'room': self.room,
            'start_time': self.start_time.strftime('%H:%M'),
            'end_time': self.end_time.strftime('%H:%M'),
            'days': self.days,
            'capacity': self.capacity,
            'enrolled': self.enrolled,
            'waitlist_count': self.waitlist_count,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat()
        } 