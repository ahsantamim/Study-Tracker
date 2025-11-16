"use client";

import { useEffect, useState, useRef } from "react";
import { MainLayout } from "@/components/layout/main-layout";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useStudyLogStore } from "@/lib/stores/study-log-store";
import { useBranchStore } from "@/lib/stores/branch-store";
import { useModuleStore } from "@/lib/stores/module-store";
import { useModuleItemStore } from "@/lib/stores/module-item-store";
import { useAuthStore } from "@/lib/stores/auth-store";
import {
  Plus,
  Clock,
  BookOpen,
  Trash2,
  CheckCircle2,
  Edit,
} from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils/cn";

export default function StudyLogsPage() {
  const { user } = useAuthStore();
  const { branches, loadBranches } = useBranchStore();
  const { modules, loadModules } = useModuleStore();
  const {
    descriptionPoints,
    problemItems,
    loadModuleItems,
    toggleDescriptionPoint,
    toggleProblemItem,
    updateDescriptionPoint,
    updateProblemItem,
    getDescriptionPoints,
    getProblemItems,
  } = useModuleItemStore();
  const {
    logs,
    loadLogs,
    addLog,
    updateLog,
    deleteLog,
    loading,
    getLogsByBranch,
  } = useStudyLogStore();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingLog, setEditingLog] = useState<string | null>(null);
  const [selectedBranch, setSelectedBranch] = useState("");
  const [selectedModule, setSelectedModule] = useState("");
  const [selectedItem, setSelectedItem] = useState("");
  const [selectedItemType, setSelectedItemType] = useState<
    "description" | "problem" | "module"
  >("module");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [time, setTime] = useState(new Date().toTimeString().slice(0, 5));
  const [duration, setDuration] = useState("");
  const [notes, setNotes] = useState("");
  const [learningSummary, setLearningSummary] = useState("");
  const [nextSteps, setNextSteps] = useState("");

  useEffect(() => {
    if (user) {
      loadBranches(user.uid);
      loadModules(user.uid);
      loadLogs(user.uid);
    }
  }, [user, loadBranches, loadModules, loadLogs]);

  const branchModules = selectedBranch
    ? modules.filter((m) => m.branchId === selectedBranch)
    : [];

  const handleAddLog = async () => {
    if (!user || !selectedBranch || !selectedModule || !duration) return;

    const timestamp = new Date(`${date}T${time}`).getTime();
    if (isNaN(timestamp)) {
      alert("Invalid date or time");
      return;
    }

    try {
      if (editingLog) {
        // Update existing log
        await updateLog(user.uid, editingLog, {
          branchId: selectedBranch,
          moduleId: selectedModule,
          itemId: selectedItem || undefined,
          itemType:
            selectedItemType === "module" ? undefined : selectedItemType,
          timestamp,
          notes: notes.trim(),
          timeSpent: parseInt(duration),
          learningSummary: learningSummary.trim() || undefined,
          nextSteps: nextSteps.trim() || undefined,
        });
      } else {
        // Add new log
        await addLog(user.uid, {
          branchId: selectedBranch,
          moduleId: selectedModule,
          itemId: selectedItem || undefined,
          itemType:
            selectedItemType === "module" ? undefined : selectedItemType,
          timestamp,
          notes: notes.trim(),
          timeSpent: parseInt(duration),
          learningSummary: learningSummary.trim() || undefined,
          nextSteps: nextSteps.trim() || undefined,
        });
      }

      setDialogOpen(false);
      setEditingLog(null);
      resetForm();
    } catch (error: any) {
      console.error("Error saving log:", error);
      const errorMessage =
        error?.message || "Failed to save study log. Please try again.";
      alert(
        `Error: ${errorMessage}\n\nPlease check:\n1. All required fields are filled\n2. Date and time are valid\n3. You are signed in`
      );
    }
  };

  const handleEditLog = async (log: any) => {
    setEditingLog(log.id);
    setSelectedBranch(log.branchId);
    setSelectedModule(log.moduleId);
    setSelectedItem(log.itemId || "");
    setSelectedItemType(log.itemType || "module");

    const logDate = new Date(log.timestamp);
    setDate(logDate.toISOString().split("T")[0]);
    setTime(logDate.toTimeString().slice(0, 5));
    setDuration(log.timeSpent.toString());
    setNotes(log.notes || "");
    setLearningSummary(log.learningSummary || "");
    setNextSteps(log.nextSteps || "");

    // Load module items when editing
    if (log.moduleId && user) {
      await loadModuleItems(user.uid, log.moduleId);
    }

    setDialogOpen(true);
  };

  const resetForm = () => {
    setEditingLog(null);
    setSelectedBranch("");
    setSelectedModule("");
    setSelectedItem("");
    setSelectedItemType("module");
    setDate(new Date().toISOString().split("T")[0]);
    setTime(new Date().toTimeString().slice(0, 5));
    setDuration("");
    setNotes("");
    setLearningSummary("");
    setNextSteps("");
  };

  const handleDelete = async (logId: string) => {
    if (!user) return;
    if (confirm("Are you sure you want to delete this log?")) {
      await deleteLog(user.uid, logId);
    }
  };

  const handleToggleItem = async (
    moduleId: string,
    itemId: string,
    type: "description" | "problem"
  ) => {
    if (!user) return;
    try {
      if (type === "description") {
        await toggleDescriptionPoint(user.uid, moduleId, itemId);
      } else {
        await toggleProblemItem(user.uid, moduleId, itemId);
      }
      // No need to reload - toggle already updates the store
    } catch (error) {
      console.error("Error toggling item:", error);
    }
  };

  const handleItemNotesUpdate = async (
    moduleId: string,
    itemId: string,
    type: "description" | "problem",
    notes: string
  ) => {
    if (!user) return;
    try {
      if (type === "description") {
        await updateDescriptionPoint(user.uid, moduleId, itemId, { notes });
      } else {
        await updateProblemItem(user.uid, moduleId, itemId, { notes });
      }
      // No need to reload - update already updates the store
    } catch (error) {
      console.error("Error updating item notes:", error);
    }
  };

  // Load items when module is selected (for dialog) - but only if dialog is open
  useEffect(() => {
    if (user && selectedModule && dialogOpen) {
      loadModuleItems(user.uid, selectedModule);
    }
  }, [user, selectedModule, dialogOpen, loadModuleItems]);

  const descItems = selectedModule ? getDescriptionPoints(selectedModule) : [];
  const probItems = selectedModule ? getProblemItems(selectedModule) : [];

  // Track which modules have loaded items for displaying in table
  const loadedModulesRef = useRef<Set<string>>(new Set());
  const [activeTab, setActiveTab] = useState<string>("all");

  // Load module items for logs that reference them (lazy loading for table display)
  useEffect(() => {
    if (!user || logs.length === 0) return;

    const loadItemsForLogs = async () => {
      const modulesToLoad = new Set<string>();

      // Find all unique modules that have logs but items aren't loaded yet
      logs.forEach((log) => {
        if (log.moduleId && !loadedModulesRef.current.has(log.moduleId)) {
          modulesToLoad.add(log.moduleId);
        }
      });

      if (modulesToLoad.size === 0) return;

      // Load items for modules that have logs
      for (const moduleId of modulesToLoad) {
        try {
          await loadModuleItems(user.uid, moduleId);
          loadedModulesRef.current.add(moduleId);
          // Small delay to prevent overwhelming Firebase
          await new Promise((resolve) => setTimeout(resolve, 100));
        } catch (error) {
          console.error(`Error loading items for module ${moduleId}:`, error);
        }
      }
    };

    loadItemsForLogs();
  }, [user, logs, loadModuleItems]);

  return (
    <MainLayout>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Study Logs</h1>
            <p className="text-muted-foreground">
              Track your study sessions and update item progress
            </p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="default">
                <Plus className="h-4 w-4 mr-2" />
                Add Study Log
              </Button>
            </DialogTrigger>
            <DialogContent className="border-[#023020] bg-[#023020]/70 max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingLog ? "Edit Study Session" : "Add Study Session"}
                </DialogTitle>
                <DialogDescription>
                  {editingLog
                    ? "Update your study session details"
                    : "Log your study session with date, duration, and notes"}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Date *</label>
                    <Input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Time *</label>
                    <Input
                      type="time"
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Branch *</label>
                  <select
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    value={selectedBranch}
                    onChange={(e) => {
                      setSelectedBranch(e.target.value);
                      setSelectedModule("");
                      setSelectedItem("");
                    }}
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
                  <label className="text-sm font-medium">Module *</label>
                  <select
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    value={selectedModule}
                    onChange={async (e) => {
                      const moduleId = e.target.value;
                      setSelectedModule(moduleId);
                      setSelectedItem("");
                      setSelectedItemType("module");
                      // Load module items when module is selected
                      if (moduleId && user) {
                        await loadModuleItems(user.uid, moduleId);
                      }
                    }}
                    disabled={!selectedBranch}
                  >
                    <option value="">Select a module</option>
                    {branchModules.map((module) => (
                      <option key={module.id} value={module.id}>
                        {module.title}
                      </option>
                    ))}
                  </select>
                </div>
                {selectedModule && (
                  <div className="space-y-2">
                    <label className="text-sm font-medium">
                      Item (Optional)
                    </label>
                    <select
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                      value={
                        selectedItem
                          ? `${selectedItemType}:${selectedItem}`
                          : ""
                      }
                      onChange={(e) => {
                        const value = e.target.value;
                        if (!value) {
                          setSelectedItem("");
                          setSelectedItemType("module");
                        } else {
                          const [type, id] = value.split(":");
                          setSelectedItem(id);
                          setSelectedItemType(
                            type as "description" | "problem"
                          );
                        }
                      }}
                    >
                      <option value="">Log at module level</option>
                      {descItems.length > 0 && (
                        <optgroup label="Description Points">
                          {descItems.map((item) => (
                            <option
                              key={item.id}
                              value={`description:${item.id}`}
                            >
                              {item.text.substring(0, 80)}
                              {item.text.length > 80 ? "..." : ""}
                            </option>
                          ))}
                        </optgroup>
                      )}
                      {probItems.length > 0 && (
                        <optgroup label="Problem Items">
                          {probItems.map((item) => (
                            <option key={item.id} value={`problem:${item.id}`}>
                              {item.title}
                            </option>
                          ))}
                        </optgroup>
                      )}
                    </select>
                  </div>
                )}
                <div className="space-y-2">
                  <label className="text-sm font-medium">
                    Duration (minutes) *
                  </label>
                  <Input
                    type="number"
                    placeholder="60"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    min="1"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Notes *</label>
                  <Textarea
                    placeholder="What did you study?"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={3}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">
                    Learning Summary (Optional)
                  </label>
                  <Textarea
                    placeholder="Key takeaways..."
                    value={learningSummary}
                    onChange={(e) => setLearningSummary(e.target.value)}
                    rows={2}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">
                    Next Steps (Optional)
                  </label>
                  <Textarea
                    placeholder="What to study next?"
                    value={nextSteps}
                    onChange={(e) => setNextSteps(e.target.value)}
                    rows={2}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => {
                    setDialogOpen(false);
                    resetForm();
                  }}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleAddLog}
                  disabled={
                    !selectedBranch ||
                    !selectedModule ||
                    !duration ||
                    !notes.trim()
                  }
                >
                  {editingLog ? "Update Log" : "Add Log"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Multi-tab interface by branch */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-pulse text-[#FAF9F6]/70">
              Loading logs...
            </div>
          </div>
        ) : branches.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 glass-strong premium-shadow rounded-2xl border border-[#023020]/50 bg-[#023020]/15 shadow-gray-900/50">
            <p className="text-lg text-[#FAF9F6]/70 mb-4">No branches yet</p>
            <p className="text-sm text-[#FAF9F6]/60 mb-6">
              Go to Syllabus page to create branches and modules
            </p>
            <Button onClick={() => (window.location.href = "/syllabus")}>
              Go to Syllabus
            </Button>
          </div>
        ) : (
          <Tabs
            defaultValue={branches[0]?.id || "all"}
            className="space-y-6"
            onValueChange={setActiveTab}
          >
            <TabsList className="glass flex-wrap">
              <TabsTrigger value="all">All Logs ({logs.length})</TabsTrigger>
              {branches.map((branch) => {
                const branchLogs = getLogsByBranch(branch.id);
                return (
                  <TabsTrigger key={branch.id} value={branch.id}>
                    {branch.name} ({branchLogs.length})
                  </TabsTrigger>
                );
              })}
            </TabsList>

            <TabsContent value="all" className="space-y-4">
              {logs.length === 0 ? (
                <div className="text-center py-12 text-[#FAF9F6]/70">
                  No study logs yet. Create your first log!
                </div>
              ) : (
                <Card className="glass-strong premium-shadow border-[#023020]/50 bg-[#023020]/15 shadow-gray-900/50 overflow-hidden">
                  <CardContent className="p-0">
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b border-[#023020]/40 bg-[#023020]">
                            <th className="text-left px-6 py-4 text-sm font-semibold text-[#FAF9F6]">
                              Date & Time
                            </th>
                            <th className="text-left px-6 py-4 text-sm font-semibold text-[#FAF9F6]">
                              Module
                            </th>
                            <th className="text-left px-6 py-4 text-sm font-semibold text-[#FAF9F6]">
                              Item
                            </th>
                            <th className="text-left px-6 py-4 text-sm font-semibold text-[#FAF9F6]">
                              Duration
                            </th>
                            <th className="text-left px-6 py-4 text-sm font-semibold text-[#FAF9F6]">
                              Notes
                            </th>
                            <th className="text-center px-6 py-4 text-sm font-semibold text-[#FAF9F6]">
                              Actions
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {logs.map((log, index) => {
                            const moduleItem = modules.find(
                              (m) => m.id === log.moduleId
                            );
                            return (
                              <tr
                                key={log.id}
                                className={`border-b border-[#023020]/30 transition-colors ${
                                  index % 2 === 0
                                    ? "bg-[#023020]/20"
                                    : "bg-[#023020]/25"
                                } hover:bg-[#023020]/35`}
                              >
                                <td className="px-6 py-4 text-sm text-[#FAF9F6]/80">
                                  {format(
                                    new Date(log.timestamp),
                                    "MMM d, yyyy"
                                  )}
                                  <br />
                                  <span className="text-xs text-[#FAF9F6]/60">
                                    {format(new Date(log.timestamp), "h:mm a")}
                                  </span>
                                </td>
                                <td className="px-6 py-4 text-sm text-[#FAF9F6]/80">
                                  {moduleItem?.title || "Unknown"}
                                </td>
                                <td className="px-6 py-4 text-sm text-[#FAF9F6]/80">
                                  {log.itemId && log.itemType
                                    ? (() => {
                                        const moduleItems =
                                          descriptionPoints[log.moduleId] || [];
                                        const probItems =
                                          problemItems[log.moduleId] || [];
                                        if (log.itemType === "description") {
                                          const item = moduleItems.find(
                                            (i) => i.id === log.itemId
                                          );
                                          return item
                                            ? item.text
                                            : "Description";
                                        } else {
                                          const item = probItems.find(
                                            (i) => i.id === log.itemId
                                          );
                                          return item ? item.title : "Problem";
                                        }
                                      })()
                                    : "Module"}
                                </td>
                                <td className="px-6 py-4 text-sm text-[#FAF9F6]/80 font-medium">
                                  {Math.round((log.timeSpent / 60) * 10) / 10}h
                                </td>
                                <td className="px-6 py-4 text-sm text-[#FAF9F6]/80 max-w-md">
                                  <div className="truncate" title={log.notes}>
                                    {log.notes}
                                  </div>
                                  {log.learningSummary && (
                                    <div className="mt-1 text-xs text-[#FAF9F6]/60">
                                      Summary:{" "}
                                      {log.learningSummary.substring(0, 30)}...
                                    </div>
                                  )}
                                </td>
                                <td className="px-6 py-4">
                                  <div className="flex items-center justify-center gap-2">
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      onClick={() => handleEditLog(log)}
                                      className="h-8 w-8 text-[#FAF9F6]/70 hover:text-[#FAF9F6]"
                                    >
                                      <Edit className="h-4 w-4" />
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      onClick={() => handleDelete(log.id)}
                                      className="h-8 w-8 text-red-500/70 hover:text-red-500"
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </Button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            {branches.map((branch) => {
              const branchLogs = getLogsByBranch(branch.id);

              return (
                <TabsContent
                  key={branch.id}
                  value={branch.id}
                  className="space-y-6"
                >
                  {branchLogs.length === 0 ? (
                    <div className="text-center py-12 text-[#FAF9F6]/70">
                      No study logs for this branch yet. Create your first log!
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {/* Branch Logs Table */}
                      {branchLogs.length > 0 && (
                        <div className="space-y-3">
                          <h3 className="text-lg font-semibold text-[#FAF9F6]">
                            All Logs for {branch.name}
                          </h3>
                          <Card className="glass-strong premium-shadow border-[#023020]/50 bg-[#023020]/15 shadow-gray-900/50 overflow-hidden">
                            <CardContent className="p-0">
                              <div className="overflow-x-auto">
                                <table className="w-full">
                                  <thead>
                                    <tr className="border-b border-[#023020]/40 bg-[#023020]">
                                      <th className="text-left px-6 py-4 text-sm font-semibold text-[#FAF9F6]">
                                        Date & Time
                                      </th>
                                      <th className="text-left px-6 py-4 text-sm font-semibold text-[#FAF9F6]">
                                        Module
                                      </th>
                                      <th className="text-left px-6 py-4 text-sm font-semibold text-[#FAF9F6]">
                                        Item
                                      </th>
                                      <th className="text-left px-6 py-4 text-sm font-semibold text-[#FAF9F6]">
                                        Duration
                                      </th>
                                      <th className="text-left px-6 py-4 text-sm font-semibold text-[#FAF9F6]">
                                        Notes
                                      </th>
                                      <th className="text-center px-6 py-4 text-sm font-semibold text-[#FAF9F6]">
                                        Actions
                                      </th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {branchLogs.map((log, idx) => {
                                      const moduleItem = modules.find(
                                        (m) => m.id === log.moduleId
                                      );
                                      return (
                                        <tr
                                          key={log.id}
                                          className={`border-b border-[#023020]/30 transition-colors ${
                                            idx % 2 === 0
                                              ? "bg-[#023020]/10"
                                              : "bg-[#023020]/15"
                                          } hover:bg-[#023020]/25`}
                                        >
                                          <td className="px-6 py-4 text-sm text-[#FAF9F6]/80">
                                            {format(
                                              new Date(log.timestamp),
                                              "MMM d, yyyy"
                                            )}
                                            <br />
                                            <span className="text-xs text-[#FAF9F6]/60">
                                              {format(
                                                new Date(log.timestamp),
                                                "h:mm a"
                                              )}
                                            </span>
                                          </td>
                                          <td className="px-6 py-4 text-sm text-[#FAF9F6]/80">
                                            {moduleItem?.title || "Unknown"}
                                          </td>
                                          <td className="px-6 py-4 text-sm text-[#FAF9F6]/80">
                                            {log.itemId && log.itemType
                                              ? (() => {
                                                  const moduleItems =
                                                    descriptionPoints[
                                                      log.moduleId
                                                    ] || [];
                                                  const probItems =
                                                    problemItems[
                                                      log.moduleId
                                                    ] || [];
                                                  if (
                                                    log.itemType ===
                                                    "description"
                                                  ) {
                                                    const item =
                                                      moduleItems.find(
                                                        (i) =>
                                                          i.id === log.itemId
                                                      );
                                                    return item
                                                      ? item.text
                                                      : "Description";
                                                  } else {
                                                    const item = probItems.find(
                                                      (i) => i.id === log.itemId
                                                    );
                                                    return item
                                                      ? item.title
                                                      : "Problem";
                                                  }
                                                })()
                                              : "Module"}
                                          </td>
                                          <td className="px-6 py-4 text-sm text-[#FAF9F6]/80 font-medium">
                                            {Math.round(
                                              (log.timeSpent / 60) * 10
                                            ) / 10}
                                            h
                                          </td>
                                          <td className="px-6 py-4 text-sm text-[#FAF9F6]/80 max-w-md">
                                            <div
                                              className="truncate"
                                              title={log.notes}
                                            >
                                              {log.notes}
                                            </div>
                                            {log.learningSummary && (
                                              <div className="mt-1 text-xs text-[#FAF9F6]/60">
                                                Summary:{" "}
                                                {log.learningSummary.substring(
                                                  0,
                                                  30
                                                )}
                                                ...
                                              </div>
                                            )}
                                          </td>
                                          <td className="px-6 py-4">
                                            <div className="flex items-center justify-center gap-2">
                                              <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() =>
                                                  handleEditLog(log)
                                                }
                                                className="h-8 w-8 text-[#FAF9F6]/70 hover:text-[#FAF9F6]"
                                              >
                                                <Edit className="h-4 w-4" />
                                              </Button>
                                              <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() =>
                                                  handleDelete(log.id)
                                                }
                                                className="h-8 w-8 text-red-500/70 hover:text-red-500"
                                              >
                                                <Trash2 className="h-4 w-4" />
                                              </Button>
                                            </div>
                                          </td>
                                        </tr>
                                      );
                                    })}
                                  </tbody>
                                </table>
                              </div>
                            </CardContent>
                          </Card>
                        </div>
                      )}
                    </div>
                  )}
                </TabsContent>
              );
            })}
          </Tabs>
        )}
      </div>
    </MainLayout>
  );
}
