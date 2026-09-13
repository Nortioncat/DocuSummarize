import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useDropzone } from "react-dropzone";
import { motion } from "framer-motion";
import { UploadCloud, FileText, Settings, CheckCircle } from "lucide-react";

import { Button } from "../components/ui/Button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../components/ui/Card";
import { cn } from "../lib/utils";

const lengthOptions = [
  { id: "short", label: "Short" },
  { id: "medium", label: "Medium" },
  { id: "long", label: "Long" },
  { id: "custom", label: "Custom" },
];

export default function Home() {
  const [file, setFile] = useState(null);
  const [lengthMode, setLengthMode] = useState("medium");
  const [customWords, setCustomWords] = useState(120);
  const [error, setError] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  
  const navigate = useNavigate();

  const onDrop = useCallback((acceptedFiles, rejectedFiles) => {
    setError(null);
    if (rejectedFiles.length > 0) {
      setError("Please upload a valid PDF file.");
      return;
    }
    if (acceptedFiles.length > 0) {
      setFile(acceptedFiles[0]);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf']
    },
    maxFiles: 1
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setError("Please upload a PDF document first.");
      return;
    }
    
    setIsUploading(true);
    setError(null);
    
    try {
      const formData = new FormData();
      formData.append('pdf', file);
      formData.append('length_mode', lengthMode);
      if (lengthMode === 'custom') {
        formData.append('target_length', customWords);
      }
      
      const response = await fetch('/api/documents', {
        method: 'POST',
        body: formData,
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to upload document');
      }
      
      navigate(`/processing/${data.job_id}`, { 
        state: { 
          fileName: file.name, 
          fileSize: file.size,
          documentId: data.document_id,
          targetLength: lengthMode === 'custom' ? customWords : lengthMode 
        } 
      });
    } catch (err) {
      console.error('Upload error:', err);
      setError(err.message || 'An unexpected error occurred during upload.');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4 md:p-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-3xl"
      >
        <div className="text-center mb-10">
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-4 bg-clip-text text-transparent bg-gradient-to-r from-primary to-blue-400">
            DocuSummarize
          </h1>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto">
            Extract and summarize insights from any readable PDF instantly. 
            Choose your desired length and let AI do the heavy lifting.
          </p>
        </div>

        <Card className="border-primary/20 shadow-2xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UploadCloud className="h-5 w-5 text-primary" />
              Upload Document
            </CardTitle>
            <CardDescription>Drag and drop a text-readable PDF to begin</CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-6">
            {/* Dropzone */}
            <div 
              {...getRootProps()} 
              className={cn(
                "border-2 border-dashed rounded-xl p-10 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-200",
                isDragActive ? "border-primary bg-primary/10" : "border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/50",
                file ? "border-green-500/50 bg-green-500/5" : ""
              )}
            >
              <input {...getInputProps()} />
              
              {file ? (
                <motion.div 
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="flex flex-col items-center gap-3"
                >
                  <div className="h-16 w-16 rounded-full bg-green-500/20 flex items-center justify-center text-green-500">
                    <CheckCircle className="h-8 w-8" />
                  </div>
                  <div>
                    <p className="font-semibold text-lg text-foreground">{file.name}</p>
                    <p className="text-sm text-muted-foreground">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                  <Button variant="outline" size="sm" onClick={(e) => { e.stopPropagation(); setFile(null); }} className="mt-2">
                    Remove file
                  </Button>
                </motion.div>
              ) : (
                <div className="flex flex-col items-center gap-4">
                  <div className="p-4 rounded-full bg-primary/10 text-primary">
                    <FileText className="h-8 w-8" />
                  </div>
                  <div>
                    <p className="text-lg font-medium">Drag & drop PDF here</p>
                    <p className="text-sm text-muted-foreground mt-1">or click to browse from your computer</p>
                  </div>
                </div>
              )}
            </div>
            
            {error && (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-destructive text-sm font-medium">
                {error}
              </motion.p>
            )}

            {/* Settings */}
            <div className="space-y-4 pt-4 border-t border-border">
              <div className="flex items-center gap-2">
                <Settings className="h-4 w-4 text-primary" />
                <h3 className="font-medium text-sm">Summary Length</h3>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {lengthOptions.map((opt) => (
                  <div
                    key={opt.id}
                    onClick={() => setLengthMode(opt.id)}
                    className={cn(
                      "rounded-lg border p-3 text-center cursor-pointer transition-all",
                      lengthMode === opt.id 
                        ? "border-primary bg-primary/15 text-primary shadow-[0_0_15px_rgba(var(--color-primary),0.3)]" 
                        : "border-border hover:border-primary/50 text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <span className="text-sm font-medium">{opt.label}</span>
                  </div>
                ))}
              </div>
              
              {lengthMode === 'custom' && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  className="flex items-center gap-4 pt-2"
                >
                  <label className="text-sm text-muted-foreground flex-shrink-0">Target Words:</label>
                  <input 
                    type="number" 
                    value={customWords} 
                    onChange={(e) => setCustomWords(Number(e.target.value))}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  />
                </motion.div>
              )}
            </div>
          </CardContent>
          
          <CardFooter className="bg-muted/30 pt-6 rounded-b-lg border-t border-border">
            <Button 
              size="lg" 
              className="w-full text-base font-semibold shadow-lg shadow-primary/25" 
              onClick={handleSubmit}
              disabled={!file || isUploading}
            >
              {isUploading ? 'Uploading...' : 'Start Summarizing'}
            </Button>
          </CardFooter>
        </Card>
      </motion.div>
    </div>
  );
}
