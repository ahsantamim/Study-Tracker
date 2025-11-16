"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Plus } from "lucide-react";
import { useSyllabusStore, Module, Topic } from "@/lib/stores/syllabus-store";
import { useAuthStore } from "@/lib/stores/auth-store";
import { breakDownSyllabus } from "@/lib/utils/ai-automations";

export function AddSyllabusDialog() {
  const [open, setOpen] = useState(false);
  const [moduleName, setModuleName] = useState("");
  const [syllabusText, setSyllabusText] = useState("");
  const [loading, setLoading] = useState(false);
  const { addModule } = useSyllabusStore();
  const { user } = useAuthStore();

  const handleSubmit = async () => {
    if (!moduleName.trim() || !syllabusText.trim() || !user) return;

    try {
      setLoading(true);

      // Break down syllabus into topics
      const topicNames = await breakDownSyllabus(syllabusText);

      // Create topics with subtopics (simple structure - each line becomes a topic)
      const topics: Topic[] = topicNames.map((name, index) => ({
        id: `topic-${Date.now()}-${index}`,
        name: name.trim(),
        completed: false,
        subtopics: [],
      }));

      const syllabusModule: Module = {
        id: `module-${Date.now()}`,
        name: moduleName.trim(),
        topics,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

      await addModule(user.uid, syllabusModule);
      setOpen(false);
      setModuleName("");
      setSyllabusText("");
    } catch (error) {
      console.error("Error adding syllabus:", error);
      alert("Failed to add syllabus. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="glass-strong premium-shadow">
          <Plus className="h-4 w-4 mr-2" />
          Add Syllabus
        </Button>
      </DialogTrigger>
      <DialogContent className="glass-strong border-border/50">
        <DialogHeader>
          <DialogTitle>Add New Syllabus Module</DialogTitle>
          <DialogDescription>
            Enter the module name and paste your syllabus text. It will be
            automatically broken down into topics.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Module Name</label>
            <Input
              placeholder="e.g., System Design, DSA, Frontend..."
              value={moduleName}
              onChange={(e) => setModuleName(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Syllabus Text</label>
            <Textarea
              placeholder="Paste your syllabus here. Each line will become a topic..."
              value={syllabusText}
              onChange={(e) => setSyllabusText(e.target.value)}
              rows={10}
              className="resize-none"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={loading}>
            {loading ? "Adding..." : "Add Module"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
