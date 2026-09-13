def allowed_file(filename):
    """
    Validates if the file has a .pdf extension.
    """
    return '.' in filename and filename.rsplit('.', 1)[1].lower() == 'pdf'
