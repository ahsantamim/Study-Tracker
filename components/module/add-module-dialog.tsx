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
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Trash2, X } from "lucide-react";
import { useModuleStore } from "@/lib/stores/module-store";
import { useModuleItemStore } from "@/lib/stores/module-item-store";
import { useBranchStore } from "@/lib/stores/branch-store";
import { useAuthStore } from "@/lib/stores/auth-store";
import { DescriptionPoint, ProblemItem } from "@/lib/types/syllabus";

interface AddModuleDialogProps {
  branchId?: string; // Optional - if provided, pre-select this branch
}

export function AddModuleDialog({ branchId }: AddModuleDialogProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // Module fields
  const [selectedBranch, setSelectedBranch] = useState(branchId || "");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // Description Points
  const [descriptionPoints, setDescriptionPoints] = useState<
    Array<{ text: string; notes: string }>
  >([{ text: "", notes: "" }]);

  // Problem Items
  const [problemItems, setProblemItems] = useState<
    Array<{
      title: string;
      url: string;
      notes: string;
      status: "not_started" | "solved" | "review_needed";
    }>
  >([]);

  const { branches } = useBranchStore();
  const { addModule } = useModuleStore();
  const { addDescriptionPoint, addProblemItem } = useModuleItemStore();
  const { user } = useAuthStore();

  const handleSubmit = async () => {
    if (!title.trim() || !selectedBranch || !startDate || !user) return;

    try {
      setLoading(true);

      // Create module ID
      const moduleId = `module-${Date.now()}-${Math.random()
        .toString(36)
        .substr(2, 9)}`;

      // Prepare module data (without undefined fields)
      const moduleData: any = {
        id: moduleId,
        branchId: selectedBranch,
        title: title.trim(),
        startDate: new Date(startDate).getTime(),
        progress: 0,
      };

      if (description.trim()) {
        moduleData.description = description.trim();
      }
      if (endDate) {
        moduleData.endDate = new Date(endDate).getTime();
      }

      // Create module
      await addModule(user.uid, moduleData);

      // Add description points
      const validDescPoints = descriptionPoints.filter((dp) => dp.text.trim());
      for (const dp of validDescPoints) {
        const itemData: any = {
          text: dp.text.trim(),
          completed: false,
        };
        if (dp.notes.trim()) {
          itemData.notes = dp.notes.trim();
        }
        await addDescriptionPoint(user.uid, moduleId, itemData);
      }

      // Add problem items
      for (const pi of problemItems) {
        if (pi.title.trim() && pi.notes.trim()) {
          const itemData: any = {
            title: pi.title.trim(),
            notes: pi.notes.trim(),
            status: pi.status || "not_started",
            completed: false,
          };
          if (pi.url.trim()) {
            itemData.url = pi.url.trim();
          }
          await addProblemItem(user.uid, moduleId, itemData);
        }
      }

      // Reset form
      setOpen(false);
      resetForm();
    } catch (error: any) {
      console.error("Error adding module:", error);
      alert(
        `Error: ${error?.message || "Failed to add module. Please try again."}`
      );
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setSelectedBranch(branchId || "");
    setTitle("");
    setDescription("");
    setStartDate("");
    setEndDate("");
    setDescriptionPoints([{ text: "", notes: "" }]);
    setProblemItems([]);
  };

  const addDescriptionPointField = () => {
    setDescriptionPoints([...descriptionPoints, { text: "", notes: "" }]);
  };

  const removeDescriptionPoint = (index: number) => {
    setDescriptionPoints(descriptionPoints.filter((_, i) => i !== index));
  };

  const updateDescriptionPoint = (
    index: number,
    field: "text" | "notes",
    value: string
  ) => {
    const updated = [...descriptionPoints];
    updated[index][field] = value;
    setDescriptionPoints(updated);
  };

  const addProblemItemField = () => {
    setProblemItems([
      ...problemItems,
      { title: "", url: "", notes: "", status: "not_started" },
    ]);
  };

  const removeProblemItem = (index: number) => {
    setProblemItems(problemItems.filter((_, i) => i !== index));
  };

  const updateProblemItem = (
    index: number,
    field: "title" | "url" | "notes" | "status",
    value: string
  ) => {
    const updated = [...problemItems];
    updated[index][field] = value as any;
    setProblemItems(updated);
  };

  const handleSplitDescriptionPoints = (text: string) => {
    const lines = text.split("\n").filter((line) => line.trim());
    setDescriptionPoints(
      lines.map((line) => ({ text: line.trim(), notes: "" }))
    );
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        setOpen(isOpen);
        if (!isOpen) resetForm();
      }}
    >
      <DialogTrigger asChild>
        <Button variant="default">
          <Plus className="h-4 w-4 mr-2" />
          Add Module
        </Button>
      </DialogTrigger>
      <DialogContent className="border-[#023020] bg-[#023020]/70 max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New Module</DialogTitle>
          <DialogDescription>
            Create a new module with description points and problem items
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-6 py-4">
          {/* Module Basic Info */}
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Branch *</label>
              <select
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={selectedBranch}
                onChange={(e) => setSelectedBranch(e.target.value)}
                disabled={!!branchId}
              >
                <option value="">Select a branch</option>
                {branches.map((branch) => (
                  <option key={branch.id} value={branch.id}>
                    {branch.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Module Title *</label>
              <Input
                placeholder="e.g., System Design Fundamentals"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">
                Description (optional)
              </label>
              <Textarea
                placeholder="Brief description of this module..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
                className="resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Start Date *</label>
                <Input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">
                  End Date (optional)
                </label>
                <Input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  min={startDate}
                />
              </div>
            </div>
          </div>

          {/* Module Items Tabs */}
          <Tabs defaultValue="description" className="space-y-4">
            <TabsList className="glass">
              <TabsTrigger value="description">Description Points</TabsTrigger>
              <TabsTrigger value="problems">Problem Items</TabsTrigger>
            </TabsList>

            {/* Description Points Tab */}
            <TabsContent value="description" className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">
                  Quick Add (Multi-line)
                </label>
                <Textarea
                  placeholder="Enter description points, one per line. Click 'Split into Items' to auto-fill below."
                  rows={4}
                  className="resize-none"
                  onBlur={(e) => {
                    if (e.target.value.trim()) {
                      handleSplitDescriptionPoints(e.target.value);
                    }
                  }}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={(e) => {
                    const textarea = e.currentTarget
                      .previousElementSibling as HTMLTextAreaElement;
                    if (textarea?.value.trim()) {
                      handleSplitDescriptionPoints(textarea.value);
                      textarea.value = "";
                    }
                  }}
                >
                  Split into Items
                </Button>
              </div>

              <div className="space-y-3 max-h-64 overflow-y-auto">
                {descriptionPoints.map((dp, index) => (
                  <div
                    key={index}
                    className="flex gap-2 items-start p-3 glass rounded-lg border border-[#023020]/40 bg-[#023020]/10"
                  >
                    <div className="flex-1 space-y-2">
                      <Input
                        placeholder="Description point..."
                        value={dp.text}
                        onChange={(e) =>
                          updateDescriptionPoint(index, "text", e.target.value)
                        }
                      />
                      <Input
                        placeholder="Notes (optional)..."
                        value={dp.notes}
                        onChange={(e) =>
                          updateDescriptionPoint(index, "notes", e.target.value)
                        }
                        className="text-xs"
                      />
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeDescriptionPoint(index)}
                      className="text-destructive"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addDescriptionPointField}
                className="w-full"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Description Point
              </Button>
            </TabsContent>

            {/* Problem Items Tab */}
            <TabsContent value="problems" className="space-y-4">
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {problemItems.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground text-sm">
                    No problem items yet. Click &quot;Add Problem Item&quot; to
                    add one.
                  </div>
                ) : (
                  problemItems.map((pi, index) => (
                    <div
                      key={index}
                      className="p-4 glass rounded-lg border border-[#023020]/40 bg-[#023020]/10 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 space-y-3">
                          <Input
                            placeholder="Problem title *"
                            value={pi.title}
                            onChange={(e) =>
                              updateProblemItem(index, "title", e.target.value)
                            }
                          />
                          <Input
                            placeholder="URL (optional)..."
                            type="url"
                            value={pi.url}
                            onChange={(e) =>
                              updateProblemItem(index, "url", e.target.value)
                            }
                            className="text-xs"
                          />
                          <select
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                            value={pi.status}
                            onChange={(e) =>
                              updateProblemItem(index, "status", e.target.value)
                            }
                          >
                            <option value="not_started">Not Started</option>
                            <option value="solved">Solved</option>
                            <option value="review_needed">Review Needed</option>
                          </select>
                          <Textarea
                            placeholder="Notes * (required)"
                            value={pi.notes}
                            onChange={(e) =>
                              updateProblemItem(index, "notes", e.target.value)
                            }
                            rows={2}
                            className="resize-none text-xs"
                            required
                          />
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeProblemItem(index)}
                          className="text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addProblemItemField}
                className="w-full"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Problem Item
              </Button>
            </TabsContent>
          </Tabs>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={
              loading || !title.trim() || !selectedBranch || !startDate || !user
            }
          >
            {loading ? "Creating..." : "Create Module"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
