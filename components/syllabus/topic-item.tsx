"use client";

import { motion } from "framer-motion";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils/cn";
import { Topic } from "@/lib/stores/syllabus-store";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useState } from "react";

interface TopicItemProps {
  topic: Topic;
  onToggle: () => void;
  onSubtopicToggle?: (subtopicId: string) => void;
}

export function TopicItem({
  topic,
  onToggle,
  onSubtopicToggle,
}: TopicItemProps) {
  const [expanded, setExpanded] = useState(false);
  const hasSubtopics = topic.subtopics.length > 0;

  return (
    <div className="space-y-2">
      <motion.div
        whileHover={{ x: 4 }}
        className={cn(
          "flex items-center gap-3 p-3 rounded-lg glass border border-border/30 transition-all",
          topic.completed && "opacity-60"
        )}
      >
        <Checkbox
          checked={topic.completed}
          onCheckedChange={onToggle}
          className="shrink-0"
        />
        <div className="flex-1 min-w-0">
          <p
            className={cn(
              "text-sm font-medium",
              topic.completed && "line-through text-muted-foreground"
            )}
          >
            {topic.name}
          </p>
        </div>
        {hasSubtopics && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="p-1 hover:bg-accent rounded"
          >
            {expanded ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </button>
        )}
      </motion.div>

      {expanded && hasSubtopics && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          className="ml-8 space-y-2"
        >
          {topic.subtopics.map((subtopic) => (
            <motion.div
              key={subtopic.id}
              whileHover={{ x: 4 }}
              className={cn(
                "flex items-center gap-3 p-2 rounded-lg glass/50 border border-border/20 transition-all",
                subtopic.completed && "opacity-60"
              )}
            >
              <Checkbox
                checked={subtopic.completed}
                onCheckedChange={() => onSubtopicToggle?.(subtopic.id)}
                className="shrink-0"
              />
              <p
                className={cn(
                  "text-xs",
                  subtopic.completed && "line-through text-muted-foreground"
                )}
              >
                {subtopic.name}
              </p>
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
}
