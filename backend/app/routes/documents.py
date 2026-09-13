import os
from flask import Blueprint, request, jsonify, current_app
from werkzeug.utils import secure_filename
from app.models.database import db, Document, Job, Summary
from app.utils.validation import allowed_file
from app.services.jobs import start_processing_job

documents_bp = Blueprint('documents', __name__)

@documents_bp.route('/documents', methods=['POST'])
def upload_document():
    # check if the post request has the file part
    if 'pdf' not in request.files:
        return jsonify({"error": "No pdf file part"}), 400
        
    file = request.files['pdf']
    if file.filename == '':
        return jsonify({"error": "No selected file"}), 400
        
    if not file or not allowed_file(file.filename):
        return jsonify({"error": "Invalid file type, only PDF is allowed"}), 400

    target_length = request.form.get('length_mode', 'medium')
    
    filename = secure_filename(file.filename)
    
    # Create DB document record
    doc = Document(filename=filename, status='processing')
    db.session.add(doc)
    db.session.commit()
    
    # Save file temporarily with document ID to ensure uniqueness
    temp_filename = f"{doc.id}_{filename}"
    filepath = os.path.join(current_app.config['UPLOAD_FOLDER'], temp_filename)
    file.save(filepath)
    
    # Start background job
    job_id = start_processing_job(current_app._get_current_object(), doc, filepath, target_length)
    
    return jsonify({
        "document_id": doc.id,
        "job_id": job_id,
        "status": "processing"
    }), 201

@documents_bp.route('/jobs/<int:job_id>', methods=['GET'])
def get_job_status(job_id):
    job = Job.query.get(job_id)
    if not job:
        return jsonify({"error": "Job not found"}), 404
        
    return jsonify({
        "status": job.status,
        "progress": job.progress,
        "current_step": job.current_step,
        "error": job.error_message
    }), 200

@documents_bp.route('/documents/<int:doc_id>/summary', methods=['GET'])
def get_document_summary(doc_id):
    doc = Document.query.get(doc_id)
    if not doc:
        return jsonify({"error": "Document not found"}), 404
        
    if doc.status != 'completed':
        return jsonify({"error": f"Document is still {doc.status}"}), 400
        
    overall_summary = Summary.query.filter_by(document_id=doc.id, summary_type='DOCUMENT').first()
    page_summaries_db = Summary.query.filter_by(document_id=doc.id, summary_type='PAGE').order_by(Summary.page_from).all()
    
    page_summaries = [
        {"page": s.page_from, "summary": s.content}
        for s in page_summaries_db
    ]
    
    return jsonify({
        "document_id": doc.id,
        "status": doc.status,
        "page_count": doc.page_count,
        "overall_summary": overall_summary.content if overall_summary else None,
        "page_summaries": page_summaries
    }), 200

@documents_bp.route('/documents/<int:doc_id>', methods=['DELETE'])
def delete_document(doc_id):
    doc = Document.query.get(doc_id)
    if not doc:
        return jsonify({"error": "Document not found"}), 404
        
    db.session.delete(doc)
    db.session.commit()
    
    return jsonify({"success": True, "status": "deleted"}), 200
