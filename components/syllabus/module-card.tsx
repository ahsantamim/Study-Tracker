"use client";

import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Trash2, MoreVertical } from "lucide-react";
import { Module } from "@/lib/stores/syllabus-store";
import { TopicItem } from "./topic-item";
import { useSyllabusStore } from "@/lib/stores/syllabus-store";
import { useAuthStore } from "@/lib/stores/auth-store";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface ModuleCardProps {
  module: Module;
}

export function ModuleCard({ module }: ModuleCardProps) {
  const { toggleTopic, toggleSubtopic, deleteModule, calculateModuleProgress } =
    useSyllabusStore();
  const { user } = useAuthStore();

  const progress = calculateModuleProgress(module);

  const handleToggleTopic = async (topicId: string) => {
    if (!user) return;
    await toggleTopic(user.uid, module.id, topicId);
  };

  const handleToggleSubtopic = async (topicId: string, subtopicId: string) => {
    if (!user) return;
    await toggleSubtopic(user.uid, module.id, topicId, subtopicId);
  };

  const handleDelete = async () => {
    if (!user) return;
    if (confirm("Are you sure you want to delete this module?")) {
      await deleteModule(user.uid, module.id);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.2 }}
    >
      <Card className="glass-strong premium-shadow border-border/50">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <CardTitle className="text-xl mb-2">{module.name}</CardTitle>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Progress</span>
                  <span className="font-medium">{progress}%</span>
                </div>
                <Progress value={progress} className="h-2" />
                <p className="text-xs text-muted-foreground">
                  {module.topics.filter((t) => t.completed).length} of{" "}
                  {module.topics.length} topics completed
                </p>
              </div>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  onClick={handleDelete}
                  className="text-destructive"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Module
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {module.topics.map((topic) => (
              <TopicItem
                key={topic.id}
                topic={topic}
                onToggle={() => handleToggleTopic(topic.id)}
                onSubtopicToggle={(subtopicId) =>
                  handleToggleSubtopic(topic.id, subtopicId)
                }
              />
            ))}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
