"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Calendar, Edit2, Save, X, CheckCircle2, Circle } from "lucide-react";
import { useModuleStore } from "@/lib/stores/module-store";
import { useModuleItemStore } from "@/lib/stores/module-item-store";
import { useAuthStore } from "@/lib/stores/auth-store";
import { Module } from "@/lib/types/syllabus";
import { format } from "date-fns";

interface ModuleViewDialogProps {
  module: Module | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ModuleViewDialog({
  module,
  open,
  onOpenChange,
}: ModuleViewDialogProps) {
  const { user } = useAuthStore();
  const { updateModule } = useModuleStore();
  const {
    loadModuleItems,
    descriptionPoints,
    problemItems,
    toggleDescriptionPoint,
    updateDescriptionPoint,
    toggleProblemItem,
    updateProblemItem,
  } = useModuleItemStore();

  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingItems, setLoadingItems] = useState(false);

  // Form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // Editing state for description points
  const [editingPointId, setEditingPointId] = useState<string | null>(null);
  const [editingPointText, setEditingPointText] = useState("");
  const [editingPointNotes, setEditingPointNotes] = useState("");

  // Load module items when module changes
  useEffect(() => {
    if (module && user && open) {
      setLoadingItems(true);
      loadModuleItems(user.uid, module.id)
        .catch(console.error)
        .finally(() => setLoadingItems(false));
    }
  }, [module, user, open, loadModuleItems]);

  // Reset form when module changes
  useEffect(() => {
    if (module) {
      setTitle(module.title);
      setDescription(module.description || "");
      setStartDate(format(new Date(module.startDate), "yyyy-MM-dd"));
      setEndDate(
        module.endDate ? format(new Date(module.endDate), "yyyy-MM-dd") : ""
      );
      setIsEditing(false);
    }
  }, [module]);

  const handleSave = async () => {
    if (!module || !user) return;

    setLoading(true);
    try {
      const updateData: any = {
        title: title.trim(),
        startDate: new Date(startDate).getTime(),
      };

      if (description.trim()) {
        updateData.description = description.trim();
      } else {
        updateData.description = "";
      }

      if (endDate) {
        updateData.endDate = new Date(endDate).getTime();
      } else {
        updateData.endDate = null;
      }

      await updateModule(user.uid, module.id, updateData);
      setIsEditing(false);
      onOpenChange(false);
    } catch (error) {
      console.error("Error updating module:", error);
      alert("Failed to update module. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleToggleDescriptionPoint = async (itemId: string) => {
    if (!module || !user) return;
    await toggleDescriptionPoint(user.uid, module.id, itemId);
  };

  const handleToggleProblemItem = async (itemId: string) => {
    if (!module || !user) return;
    await toggleProblemItem(user.uid, module.id, itemId);
  };

  const handleSaveDescriptionPoint = async (pointId: string) => {
    if (!module || !user || !editingPointText.trim()) return;
    try {
      await updateDescriptionPoint(user.uid, module.id, pointId, {
        text: editingPointText.trim(),
        notes: editingPointNotes.trim() || undefined,
      });
      setEditingPointId(null);
      setEditingPointText("");
      setEditingPointNotes("");
    } catch (error) {
      console.error("Error updating description point:", error);
      alert("Failed to update description point. Please try again.");
    }
  };

  const handleStartEditPoint = (point: any) => {
    setEditingPointId(point.id);
    setEditingPointText(point.text);
    setEditingPointNotes(point.notes || "");
  };

  const handleCancelEditPoint = () => {
    setEditingPointId(null);
    setEditingPointText("");
    setEditingPointNotes("");
  };

  const moduleDescPoints = module ? descriptionPoints[module.id] || [] : [];
  const moduleProbItems = module ? problemItems[module.id] || [] : [];

  if (!module) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-[#023020]/70 border-[#023020] max-w-4xl max-h-[90vh] overflow-y-auto [&>button]:hidden">
        <DialogHeader className="relative">
          <div className="flex items-start justify-between pr-8">
            <div className="flex-1">
              {isEditing ? (
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="text-xl font-bold mb-2"
                  placeholder="Module Title"
                />
              ) : (
                <DialogTitle className="text-xl md:text-2xl text-[#FAF9F6] mb-2">
                  {module.title}
                </DialogTitle>
              )}
              {isEditing ? (
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="text-sm text-[#FAF9F6]/70 mb-4"
                  placeholder="Module Description (optional)"
                  rows={2}
                />
              ) : (
                module.description && (
                  <DialogDescription className="text-[#FAF9F6]/70">
                    {module.description}
                  </DialogDescription>
                )
              )}
            </div>
          </div>
          {!isEditing && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsEditing(true)}
              className="absolute right-0 top-0 h-8 w-8 p-0 text-[#FAF9F6]/70 hover:text-[#FAF9F6] hover:bg-[#023020]/30"
            >
              <Edit2 className="h-4 w-4" />
            </Button>
          )}
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Module Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="flex-1">
                <label className="text-sm font-medium text-[#FAF9F6]/70 mb-1 block">
                  Start Date
                </label>
                {isEditing ? (
                  <Input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                ) : (
                  <div className="flex items-center gap-2 text-sm text-[#FAF9F6]/80">
                    <Calendar className="h-4 w-4" />
                    <span>
                      {format(new Date(module.startDate), "MMM d, yyyy")}
                    </span>
                  </div>
                )}
              </div>
              <div className="flex-1">
                <label className="text-sm font-medium text-[#FAF9F6]/70 mb-1 block">
                  End Date (optional)
                </label>
                {isEditing ? (
                  <Input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                  />
                ) : (
                  module.endDate && (
                    <div className="flex items-center gap-2 text-sm text-[#FAF9F6]/80">
                      <Calendar className="h-4 w-4" />
                      <span>
                        {format(new Date(module.endDate), "MMM d, yyyy")}
                      </span>
                    </div>
                  )
                )}
              </div>
            </div>

            {/* Progress */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-[#FAF9F6]/70 font-medium">Progress</span>
                <span className="font-bold text-[#023020] text-lg">
                  {module.progress}%
                </span>
              </div>
              <Progress value={module.progress} className="h-2.5 md:h-3" />
            </div>
          </div>

          {/* Description Points */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-[#FAF9F6]">
              Description Points ({moduleDescPoints.length})
            </h3>
            {loadingItems ? (
              <div className="text-sm text-[#FAF9F6]/60">Loading items...</div>
            ) : moduleDescPoints.length === 0 ? (
              <div className="text-sm text-[#FAF9F6]/60">
                No description points yet
              </div>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {moduleDescPoints.map((point) => (
                  <div
                    key={point.id}
                    className="flex items-start gap-3 p-3 rounded-lg border border-[#023020]/40 bg-[#023020]/10"
                  >
                    <button
                      onClick={() => handleToggleDescriptionPoint(point.id)}
                      className="mt-0.5 flex-shrink-0"
                      disabled={editingPointId === point.id}
                    >
                      {point.completed ? (
                        <CheckCircle2 className="h-5 w-5 text-[#023020]" />
                      ) : (
                        <Circle className="h-5 w-5 text-[#FAF9F6]/40" />
                      )}
                    </button>
                    <div className="flex-1">
                      {editingPointId === point.id ? (
                        <div className="space-y-2">
                          <Input
                            value={editingPointText}
                            onChange={(e) =>
                              setEditingPointText(e.target.value)
                            }
                            placeholder="Description point text"
                            className="text-sm"
                          />
                          <Textarea
                            value={editingPointNotes}
                            onChange={(e) =>
                              setEditingPointNotes(e.target.value)
                            }
                            placeholder="Notes (optional)"
                            rows={2}
                            className="text-xs resize-none"
                          />
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() =>
                                handleSaveDescriptionPoint(point.id)
                              }
                              disabled={!editingPointText.trim()}
                              className="h-7 text-xs"
                            >
                              Save
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={handleCancelEditPoint}
                              className="h-7 text-xs"
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1">
                              <p
                                className={`text-sm ${
                                  point.completed
                                    ? "text-[#FAF9F6]/60 line-through"
                                    : "text-[#FAF9F6]"
                                }`}
                              >
                                {point.text}
                              </p>
                              {point.notes && (
                                <p className="text-xs text-[#FAF9F6]/50 mt-1">
                                  {point.notes}
                                </p>
                              )}
                            </div>
                            {isEditing && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleStartEditPoint(point)}
                                className="h-6 w-6 p-0 text-[#FAF9F6]/50 hover:text-[#FAF9F6]"
                              >
                                <Edit2 className="h-3 w-3" />
                              </Button>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Problem Items */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-[#FAF9F6]">
              Problem Items ({moduleProbItems.length})
            </h3>
            {loadingItems ? (
              <div className="text-sm text-[#FAF9F6]/60">Loading items...</div>
            ) : moduleProbItems.length === 0 ? (
              <div className="text-sm text-[#FAF9F6]/60">
                No problem items yet
              </div>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {moduleProbItems.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-lg border border-[#023020]/40 bg-[#023020]/10"
                  >
                    <div className="flex items-start gap-3">
                      <button
                        onClick={() => handleToggleProblemItem(item.id)}
                        className="mt-0.5 flex-shrink-0"
                      >
                        {item.completed ? (
                          <CheckCircle2 className="h-5 w-5 text-[#023020]" />
                        ) : (
                          <Circle className="h-5 w-5 text-[#FAF9F6]/40" />
                        )}
                      </button>
                      <div className="flex-1 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1">
                            <p
                              className={`text-sm font-medium ${
                                item.completed
                                  ? "text-[#FAF9F6]/60 line-through"
                                  : "text-[#FAF9F6]"
                              }`}
                            >
                              {item.title}
                            </p>
                            {item.url && (
                              <a
                                href={item.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-xs text-[#023020] hover:underline"
                              >
                                {item.url}
                              </a>
                            )}
                          </div>
                          <span
                            className={`text-xs px-2 py-1 rounded ${
                              item.status === "solved"
                                ? "bg-green-500/20 text-green-400"
                                : item.status === "review_needed"
                                ? "bg-yellow-500/20 text-yellow-400"
                                : "bg-gray-500/20 text-gray-400"
                            }`}
                          >
                            {item.status === "solved"
                              ? "Solved"
                              : item.status === "review_needed"
                              ? "Review"
                              : "Not Started"}
                          </span>
                        </div>
                        {item.notes && (
                          <p className="text-xs text-[#FAF9F6]/50">
                            {item.notes}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <DialogFooter>
          {isEditing ? (
            <>
              <Button
                variant="outline"
                onClick={() => {
                  setIsEditing(false);
                  setEditingPointId(null);
                  // Reset form
                  if (module) {
                    setTitle(module.title);
                    setDescription(module.description || "");
                    setStartDate(
                      format(new Date(module.startDate), "yyyy-MM-dd")
                    );
                    setEndDate(
                      module.endDate
                        ? format(new Date(module.endDate), "yyyy-MM-dd")
                        : ""
                    );
                  }
                }}
                disabled={loading}
              >
                <X className="h-4 w-4 mr-2" />
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                disabled={loading || !title.trim() || !startDate}
              >
                {loading ? (
                  "Saving..."
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    Save Changes
                  </>
                )}
              </Button>
            </>
          ) : (
            <div className="flex items-center justify-between w-full">
              <Button
                variant="ghost"
                onClick={() => setIsEditing(true)}
                className="text-[#FAF9F6]/70 hover:text-[#FAF9F6]"
              >
                <Edit2 className="h-4 w-4 mr-2" />
                Edit
              </Button>
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Close
              </Button>
            </div>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
