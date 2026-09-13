import { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Download, Copy, ArrowLeft, ChevronDown, Check, FileText } from "lucide-react";

import { Button } from "../components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../components/ui/Card";
import { cn } from "../lib/utils";



export default function Results() {
  const { documentId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const documentState = location.state || { fileName: "Document.pdf", targetLength: "medium" };
  
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);
  const [expandedPages, setExpandedPages] = useState({});

  useEffect(() => {
    const fetchResults = async () => {
      try {
        const response = await fetch(`/api/documents/${documentId}/summary`);
        const result = await response.json();
        
        if (!response.ok) {
          throw new Error(result.error || 'Failed to fetch summary');
        }
        
        // Map the backend structure to our frontend state structure
        setData({
          documentId: result.document_id,
          fileName: documentState.fileName,
          pageCount: result.page_count,
          status: result.status,
          overallGist: result.overall_summary,
          pageSummaries: result.page_summaries
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    
    fetchResults();
  }, [documentId, documentState.fileName]);

  const handleCopy = () => {
    navigator.clipboard.writeText(data.overallGist);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  
  const handleDownload = () => {
    const element = document.createElement("a");
    const file = new Blob([data.overallGist], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `${data.fileName}_summary.txt`;
    document.body.appendChild(element); // Required for this to work in FireFox
    element.click();
  };

  const togglePage = (page) => {
    setExpandedPages(prev => ({ ...prev, [page]: !prev[page] }));
  };

  return (
    <div className="flex min-h-screen flex-col p-4 md:p-8 max-w-5xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full"
      >
        {loading && (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-12 h-12 rounded-full border-4 border-primary border-t-transparent animate-spin mb-4" />
            <p className="text-muted-foreground">Loading summaries...</p>
          </div>
        )}

        {error && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 bg-destructive/10 text-destructive rounded-full flex items-center justify-center mb-4">
              <FileText className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-bold mb-2">Error Loading Results</h2>
            <p className="text-muted-foreground mb-6">{error}</p>
            <Button onClick={() => navigate("/")}>Go Back to Home</Button>
          </div>
        )}

        {data && (
          <>
        <div className="flex items-center justify-between mb-8">
          <Button variant="ghost" onClick={() => navigate("/")} className="gap-2 text-muted-foreground hover:text-foreground">
            <ArrowLeft className="w-4 h-4" />
            Upload Another
          </Button>
          <div className="flex gap-3">
            <Button variant="outline" onClick={handleCopy} className="gap-2">
              {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
              {copied ? "Copied" : "Copy Gist"}
            </Button>
            <Button onClick={handleDownload} className="gap-2 shadow-lg shadow-primary/20">
              <Download className="w-4 h-4" />
              Download
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Metadata Sidebar */}
          <div className="md:col-span-4 space-y-6">
            <Card className="glass-card border-border/50">
              <CardHeader className="pb-4">
                <CardTitle className="text-xl flex items-center gap-2">
                  <FileText className="w-5 h-5 text-primary" />
                  Document Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">File Name</p>
                  <p className="font-medium truncate" title={data.fileName}>{data.fileName}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Pages Extracted</p>
                  <p className="font-medium">{data.pageCount} pages</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Target Length</p>
                  <p className="font-medium capitalize">{documentState.targetLength}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Status</p>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-green-500/10 text-green-500 text-xs font-medium border border-green-500/20">
                    <Check className="w-3 h-3" /> Completed
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Results Main Content */}
          <div className="md:col-span-8 space-y-6">
            {/* Overall Gist */}
            <Card className="border-primary/30 shadow-xl overflow-hidden relative">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-blue-500" />
              <CardHeader>
                <CardTitle className="text-2xl">Overall Gist</CardTitle>
                <CardDescription>Synthesized summary of the entire document</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-foreground leading-relaxed text-lg">
                  {data.overallGist}
                </p>
              </CardContent>
            </Card>

            {/* Page Summaries */}
            <div className="pt-4">
              <h3 className="text-xl font-semibold mb-4 px-1">Page Summaries</h3>
              <div className="space-y-3">
                {data.pageSummaries.map((item, index) => (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    key={item.page}
                    className="border border-border/60 bg-card rounded-lg overflow-hidden glass transition-colors hover:border-primary/30"
                  >
                    <button
                      className="w-full flex items-center justify-between p-4 text-left focus:outline-none focus-visible:bg-muted/50"
                      onClick={() => togglePage(item.page)}
                    >
                      <span className="font-medium text-foreground">Page {item.page}</span>
                      <ChevronDown 
                        className={cn(
                          "w-5 h-5 text-muted-foreground transition-transform duration-200", 
                          expandedPages[item.page] && "rotate-180 text-primary"
                        )} 
                      />
                    </button>
                    <AnimatePresence>
                      {expandedPages[item.page] && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <div className="p-4 pt-0 text-muted-foreground text-sm border-t border-border/30 mt-1">
                            {item.summary}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>
        </>
        )}
      </motion.div>
    </div>
  );
}
