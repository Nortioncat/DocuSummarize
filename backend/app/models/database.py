from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

db = SQLAlchemy()

class Document(db.Model):
    __tablename__ = 'documents'
    id = db.Column(db.Integer, primary_key=True)
    filename = db.Column(db.String(255), nullable=False)
    page_count = db.Column(db.Integer, default=0)
    status = db.Column(db.String(50), default='pending') # pending, processing, completed, error
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    pages = db.relationship('Page', backref='document', cascade="all, delete-orphan")
    summaries = db.relationship('Summary', backref='document', cascade="all, delete-orphan")
    jobs = db.relationship('Job', backref='document', cascade="all, delete-orphan")

class Page(db.Model):
    __tablename__ = 'pages'
    id = db.Column(db.Integer, primary_key=True)
    document_id = db.Column(db.Integer, db.ForeignKey('documents.id'), nullable=False)
    page_number = db.Column(db.Integer, nullable=False)
    text = db.Column(db.Text, nullable=False)

class Summary(db.Model):
    __tablename__ = 'summaries'
    id = db.Column(db.Integer, primary_key=True)
    document_id = db.Column(db.Integer, db.ForeignKey('documents.id'), nullable=False)
    page_from = db.Column(db.Integer, nullable=True)
    page_to = db.Column(db.Integer, nullable=True)
    summary_type = db.Column(db.String(50), nullable=False) # PAGE, RANGE, DOCUMENT
    target_length = db.Column(db.Integer, nullable=True)
    content = db.Column(db.Text, nullable=False)

class Job(db.Model):
    __tablename__ = 'jobs'
    id = db.Column(db.Integer, primary_key=True)
    document_id = db.Column(db.Integer, db.ForeignKey('documents.id'), nullable=False)
    status = db.Column(db.String(50), default='pending') # pending, in_progress, completed, failed
    progress = db.Column(db.Float, default=0.0)
    current_step = db.Column(db.String(255), nullable=True)
    error_message = db.Column(db.Text, nullable=True)
    started_at = db.Column(db.DateTime, default=datetime.utcnow)
    completed_at = db.Column(db.DateTime, nullable=True)
