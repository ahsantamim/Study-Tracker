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
import { Plus } from "lucide-react";
import { useBranchStore } from "@/lib/stores/branch-store";
import { useAuthStore } from "@/lib/stores/auth-store";

export function AddBranchDialog() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const { addBranch } = useBranchStore();
  const { user } = useAuthStore();

  const handleSubmit = async () => {
    if (!name.trim() || !user) return;

    try {
      setLoading(true);

      const branchId = `branch-${Date.now()}-${Math.random()
        .toString(36)
        .substr(2, 9)}`;

      const branchData: any = {
        id: branchId,
        name: name.trim(),
      };

      // Only include description if it's not empty
      if (description.trim()) {
        branchData.description = description.trim();
      }

      await addBranch(user.uid, branchData);

      setOpen(false);
      setName("");
      setDescription("");
    } catch (error: any) {
      console.error("Error adding branch:", error);
      const errorMessage =
        error?.message || "Failed to add branch. Please try again.";
      alert(
        `Error: ${errorMessage}\n\nPlease check:\n1. Firebase is properly configured\n2. Firestore database is enabled\n3. You are signed in`
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="default">
          <Plus className="h-4 w-4 mr-2" />
          Add Branch
        </Button>
      </DialogTrigger>
      <DialogContent className="border-[#023020] bg-[#023020]/70">
        <DialogHeader>
          <DialogTitle>Add New Branch</DialogTitle>
          <DialogDescription>
            Create a new branch to organize your modules (e.g., &quot;System
            Design&quot;, &quot;LeetCode&quot;)
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Branch Name *</label>
            <Input
              placeholder="e.g., System Design, LeetCode Problem List..."
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">
              Description (optional)
            </label>
            <Textarea
              placeholder="Brief description of this branch..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="resize-none"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={loading || !name.trim()}>
            {loading ? "Adding..." : "Add Branch"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
