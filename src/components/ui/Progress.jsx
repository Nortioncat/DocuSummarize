import * as React from "react";
import { cn } from "../../lib/utils";
import { motion } from "framer-motion";

const Progress = React.forwardRef(({ className, value, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "relative h-4 w-full overflow-hidden rounded-full bg-secondary",
      className
    )}
    {...props}
  >
    <motion.div
      className="h-full w-full flex-1 bg-primary transition-all"
      initial={{ x: "-100%" }}
      animate={{ x: `-${100 - (value || 0)}%` }}
      transition={{ duration: 0.5, ease: "easeInOut" }}
    />
  </div>
));
Progress.displayName = "Progress";

export { Progress };
