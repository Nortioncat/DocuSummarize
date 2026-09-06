import { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { Loader2, CheckCircle2, Circle, FileText } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../components/ui/Card";
import { Progress } from "../components/ui/Progress";

const STEPS = [
  { id: "validate", label: "Validate PDF" },
  { id: "extract", label: "Extract text" },
  { id: "summarize", label: "Summarize pages" },
  { id: "aggregate", label: "Build overall gist" },
];

export default function Processing() {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const documentState = location.state || { fileName: "Document.pdf", fileSize: 1048576, targetLength: "medium" };

  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [progressValue, setProgressValue] = useState(0);

  useEffect(() => {
    // Simulate processing pipeline
    let currentProgress = 0;
    const interval = setInterval(() => {
      currentProgress += Math.random() * 8 + 2; // Add 2-10% progress
      
      if (currentProgress >= 100) {
        currentProgress = 100;
        clearInterval(interval);
        
        // Final transition to results
        setTimeout(() => {
          navigate(`/results/${jobId}`, { state: documentState });
        }, 1000);
      }
      
      setProgressValue(currentProgress);
      
      // Update step based on progress
      if (currentProgress < 20) setCurrentStepIndex(0);
      else if (currentProgress < 50) setCurrentStepIndex(1);
      else if (currentProgress < 85) setCurrentStepIndex(2);
      else setCurrentStepIndex(3);
      
    }, 400); // Update every 400ms

    return () => clearInterval(interval);
  }, [jobId, navigate, documentState]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4 md:p-8">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-2xl"
      >
        <Card className="border-primary/20 shadow-2xl glass-card">
          <CardHeader className="text-center pb-8 border-b border-border/50">
            <div className="mx-auto w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center text-primary mb-4">
              <Loader2 className="w-8 h-8 animate-spin" />
            </div>
            <CardTitle className="text-3xl">Processing Document...</CardTitle>
            <CardDescription className="text-base mt-2 flex items-center justify-center gap-2">
              <FileText className="w-4 h-4" />
              {documentState.fileName}
            </CardDescription>
          </CardHeader>

          <CardContent className="pt-8 space-y-8">
            <div className="space-y-2">
              <div className="flex justify-between text-sm font-medium mb-2">
                <span className="text-muted-foreground">
                  Step {currentStepIndex + 1} of {STEPS.length}: {STEPS[currentStepIndex].label}
                </span>
                <span className="text-primary">{Math.round(progressValue)}%</span>
              </div>
              <Progress value={progressValue} className="h-3" />
            </div>

            <div className="bg-background/40 rounded-lg p-6 border border-border/50">
              <ul className="space-y-5">
                {STEPS.map((step, index) => {
                  const isCompleted = index < currentStepIndex;
                  const isCurrent = index === currentStepIndex;
                  
                  return (
                    <motion.li 
                      key={step.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        {isCompleted ? (
                          <CheckCircle2 className="w-5 h-5 text-green-500" />
                        ) : isCurrent ? (
                          <Loader2 className="w-5 h-5 text-primary animate-spin" />
                        ) : (
                          <Circle className="w-5 h-5 text-muted-foreground/50" />
                        )}
                        <span className={`font-medium ${isCompleted ? 'text-foreground' : isCurrent ? 'text-primary' : 'text-muted-foreground'}`}>
                          {step.label}
                        </span>
                      </div>
                      <span className="text-sm font-medium text-muted-foreground">
                        {isCompleted ? 'Done' : isCurrent ? 'Running' : 'Pending'}
                      </span>
                    </motion.li>
                  );
                })}
              </ul>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
