import pytest
import io
import json
from app import create_app
from app.models.database import db, Document

@pytest.fixture
def app():
    # Setup app with a test database
    app = create_app({
        'TESTING': True,
        'SQLALCHEMY_DATABASE_URI': 'sqlite:///:memory:',
        'SQLALCHEMY_TRACK_MODIFICATIONS': False,
        'UPLOAD_FOLDER': 'test_uploads'
    })
    
    with app.app_context():
        db.create_all()
        yield app
        db.session.remove()
        db.drop_all()

@pytest.fixture
def client(app):
    return app.test_client()

def test_upload_document(client, mocker):
    # Mock the background job so it doesn't try to process the dummy PDF
    mocker.patch('app.routes.documents.start_processing_job', return_value=1)
    
    data = {
        'pdf': (io.BytesIO(b"%PDF-1.4 dummy content"), 'test.pdf'),
        'length_mode': 'short'
    }
    
    response = client.post('/api/documents', data=data, content_type='multipart/form-data')
    assert response.status_code == 201
    json_data = json.loads(response.data)
    assert 'document_id' in json_data
    assert 'job_id' in json_data
    assert json_data['status'] == 'processing'

def test_upload_invalid_file(client):
    data = {
        'pdf': (io.BytesIO(b"dummy text content"), 'test.txt'),
    }
    response = client.post('/api/documents', data=data, content_type='multipart/form-data')
    assert response.status_code == 400
    assert b"Invalid file type" in response.data

def test_get_job_status(client, app):
    from app.models.database import Job
    with app.app_context():
        # Setup fake job
        doc = Document(filename="test.pdf")
        db.session.add(doc)
        db.session.commit()
        job = Job(document_id=doc.id, status="in_progress", progress=50.0)
        db.session.add(job)
        db.session.commit()
        job_id = job.id

    response = client.get(f'/api/jobs/{job_id}')
    assert response.status_code == 200
    json_data = json.loads(response.data)
    assert json_data['status'] == 'in_progress'
    assert json_data['progress'] == 50.0

def test_get_document_summary_not_ready(client, app):
    with app.app_context():
        doc = Document(filename="test.pdf", status="processing")
        db.session.add(doc)
        db.session.commit()
        doc_id = doc.id
        
    response = client.get(f'/api/documents/{doc_id}/summary')
    assert response.status_code == 400
    assert b"is still processing" in response.data

def test_get_document_summary_completed(client, app):
    from app.models.database import Summary
    with app.app_context():
        doc = Document(filename="test.pdf", status="completed", page_count=2)
        db.session.add(doc)
        db.session.commit()
        doc_id = doc.id
        
        db.session.add(Summary(document_id=doc.id, summary_type='DOCUMENT', content='Overall gist'))
        db.session.add(Summary(document_id=doc.id, summary_type='PAGE', page_from=1, content='Page 1 summary'))
        db.session.add(Summary(document_id=doc.id, summary_type='PAGE', page_from=2, content='Page 2 summary'))
        db.session.commit()

    response = client.get(f'/api/documents/{doc_id}/summary')
    assert response.status_code == 200
    json_data = json.loads(response.data)
    assert json_data['overall_summary'] == 'Overall gist'
    assert len(json_data['page_summaries']) == 2
    assert json_data['page_summaries'][0]['page'] == 1
