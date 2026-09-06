import { useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Download, Copy, ArrowLeft, ChevronDown, Check, FileText } from "lucide-react";

import { Button } from "../components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../components/ui/Card";
import { cn } from "../lib/utils";

// Mock data generation based on target length
const generateMockData = (fileName, targetLength) => {
  const pages = Math.floor(Math.random() * 5) + 3; // 3 to 7 pages
  
  const pageSummaries = Array.from({ length: pages }).map((_, i) => ({
    page: i + 1,
    summary: `This is a generated summary for page ${i + 1}. It covers the key arguments, data points, and context found in this section of the document. The text extraction successfully parsed the content despite complex formatting.`
  }));

  let overallGist = "The document provides a comprehensive overview of the subject matter, detailing specific operational metrics and strategic goals. It concludes with actionable recommendations for future growth and risk mitigation strategies.";
  
  if (targetLength === 'short' || targetLength < 100) {
    overallGist = "A brief report on operational metrics and strategic goals with future recommendations.";
  } else if (targetLength === 'long' || targetLength > 200) {
    overallGist = "This extensive report outlines the foundational operational metrics, detailing performance across multiple quarters. It highlights significant strategic achievements, potential areas for improvement, and provides a deep dive into financial health. The document concludes with a robust set of actionable recommendations aimed at future growth, market expansion, and comprehensive risk mitigation strategies for the upcoming fiscal year.";
  }

  return {
    documentId: 42,
    fileName,
    pageCount: pages,
    status: "completed",
    overallGist,
    pageSummaries
  };
};

export default function Results() {
  const { documentId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const documentState = location.state || { fileName: "Document.pdf", targetLength: "medium" };
  
  const [data] = useState(() => generateMockData(documentState.fileName, documentState.targetLength));
  const [copied, setCopied] = useState(false);
  const [expandedPages, setExpandedPages] = useState({});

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
      </motion.div>
    </div>
  );
}
