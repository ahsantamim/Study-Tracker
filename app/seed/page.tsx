"use client";

import { useState } from "react";
import { MainLayout } from "@/components/layout/main-layout";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAuthStore } from "@/lib/stores/auth-store";
import { useBranchStore } from "@/lib/stores/branch-store";
import { useModuleStore } from "@/lib/stores/module-store";
import { useModuleItemStore } from "@/lib/stores/module-item-store";
import { CheckCircle2, AlertCircle, Loader2 } from "lucide-react";

interface SeedData {
  branches: Array<{
    id: string;
    name: string;
    description?: string;
    modules: Array<{
      id: string;
      title: string;
      description?: string;
      startDate: number;
      endDate?: number;
      descriptionPoints: string[];
    }>;
  }>;
}

const seedData: SeedData = {
  branches: [
    {
      id: "branch-system-design",
      name: "System Design",
      description: "3-Month System Design Syllabus (Senior-Level)",
      modules: [
        {
          id: "module-sd-week1",
          title: "Week 1: Fundamentals",
          description: "Build intuition for scalable systems - core concepts",
          startDate: Date.now(),
          descriptionPoints: [
            "Latency vs throughput",
            "Load balancing",
            "Caching strategies (client/server/CDN)",
            "Database types (SQL, NoSQL, time-series, key-value)",
            "Consistency models: strong vs eventual",
            "Horizontal vs vertical scaling",
            "Explain each concept in your own words in Notion",
          ],
        },
        {
          id: "module-sd-week2",
          title: "Week 2: Networking + Reliability",
          startDate: Date.now() + 7 * 24 * 60 * 60 * 1000,
          descriptionPoints: [
            "DNS, TCP, UDP",
            "REST vs GraphQL vs gRPC",
            "Reverse proxies (Nginx)",
            "Circuit breakers",
            "Retry/backoff",
            "Idempotency",
          ],
        },
        {
          id: "module-sd-week3",
          title: "Week 3: Databases Deep Dive",
          startDate: Date.now() + 14 * 24 * 60 * 60 * 1000,
          descriptionPoints: [
            "Indexing",
            "Query planning",
            "Replication, partitioning, sharding",
            "CAP theorem",
            "Read replicas + write masters",
            "Transaction isolation",
          ],
        },
        {
          id: "module-sd-week4",
          title: "Week 4: Storage + Queues + Event Systems",
          startDate: Date.now() + 21 * 24 * 60 * 60 * 1000,
          descriptionPoints: [
            "Message queues (Kafka, RabbitMQ, SQS)",
            "Streams vs Queues",
            "Distributed logs",
            "Event-driven architecture",
          ],
        },
        {
          id: "module-sd-week5",
          title: "Week 5: Design a URL Shortener",
          description: "Hands-on system design practice",
          startDate: Date.now() + 28 * 24 * 60 * 60 * 1000,
          descriptionPoints: [
            "Hashing concepts",
            "Write-heavy vs read-heavy systems",
            "Caching strategies",
            "Database partitioning",
            "Design and document URL shortener system",
          ],
        },
        {
          id: "module-sd-week6",
          title: "Week 6: Design Instagram or TikTok",
          startDate: Date.now() + 35 * 24 * 60 * 60 * 1000,
          descriptionPoints: [
            "Newsfeed generation",
            "Media storage",
            "Fan-out on write/read",
            "CDN implementation",
            "Caching layers",
            "Design and document social media platform",
          ],
        },
        {
          id: "module-sd-week7",
          title: "Week 7: Design WhatsApp / Messenger",
          startDate: Date.now() + 42 * 24 * 60 * 60 * 1000,
          descriptionPoints: [
            "Real-time messaging architecture",
            "WebSockets implementation",
            "Delivery receipts system",
            "Presence indicator",
            "Partitioning chats",
            "Design and document messaging system",
          ],
        },
        {
          id: "module-sd-week8",
          title: "Week 8: Design Uber or Food Delivery",
          startDate: Date.now() + 49 * 24 * 60 * 60 * 1000,
          descriptionPoints: [
            "Geospatial indexing",
            "Matching engine",
            "Event pipelines",
            "Data freshness vs latency",
            "Design and document ride-sharing system",
          ],
        },
        {
          id: "module-sd-week9",
          title: "Week 9: Reliability + Observability",
          startDate: Date.now() + 56 * 24 * 60 * 60 * 1000,
          descriptionPoints: [
            "Logging strategies",
            "Metrics collection",
            "Monitoring systems",
            "Distributed tracing",
            "SLO, SLA, SLI",
          ],
        },
        {
          id: "module-sd-week10",
          title: "Week 10: Concurrency + Fault Tolerance",
          startDate: Date.now() + 63 * 24 * 60 * 60 * 1000,
          descriptionPoints: [
            "Locks and synchronization",
            "Race conditions",
            "Deadlocks prevention",
            "Leader election",
            "Distributed consistency",
          ],
        },
        {
          id: "module-sd-week11",
          title: "Week 11: Load Testing + Capacity Estimation",
          startDate: Date.now() + 70 * 24 * 60 * 60 * 1000,
          descriptionPoints: [
            "QPS calculation",
            "Storage estimation",
            "Traffic spikes handling",
            "Load testing tools and techniques",
          ],
        },
        {
          id: "module-sd-week12",
          title: "Week 12: Mock Interview + Review",
          startDate: Date.now() + 77 * 24 * 60 * 60 * 1000,
          descriptionPoints: [
            "Do system design interview questions",
            "Draw system diagrams",
            "Record voice explanations",
            "Pick 3 systems and explain them in 15 minutes each",
            "Review all concepts covered",
          ],
        },
      ],
    },
    {
      id: "branch-dsa",
      name: "DSA with Problem Solving",
      description:
        "Full DSA Syllabus + Roadmap (8–12 weeks) with 200 LeetCode Problems",
      modules: [
        {
          id: "module-dsa-phase1",
          title: "Phase 1: Core Foundations",
          description: "Build core data structure and algorithm foundations",
          startDate: Date.now(),
          descriptionPoints: [
            "Arrays - fundamentals and patterns",
            "Hashmaps - implementation and usage",
            "Two pointers technique",
            "Sliding window pattern",
            "Stack operations",
            "Queue operations",
            "String manipulation",
          ],
        },
        {
          id: "module-dsa-arrays",
          title: "Arrays (20 Problems)",
          description: "Complete 20 array problems from LeetCode",
          startDate: Date.now(),
          descriptionPoints: [
            "Two Sum",
            "Best Time to Buy Sell Stock I",
            "Remove Duplicates from Sorted Array",
            "Rotate Array",
            "Plus One",
            "Merge Sorted Array",
            "Majority Element",
            "Contains Duplicate",
            "Missing Number",
            "Move Zeroes",
            "Two Sum II",
            "3Sum",
            "Product Except Self",
            "Maximum Subarray",
            "Interval Merge",
            "Insert Interval",
            "Spiral Matrix",
            "Set Matrix Zeroes",
            "Search in Rotated Sorted Array",
            "Container With Most Water",
          ],
        },
        {
          id: "module-dsa-strings",
          title: "Strings (20 Problems)",
          description: "Complete 20 string problems from LeetCode",
          startDate: Date.now(),
          descriptionPoints: [
            "Valid Anagram",
            "Valid Palindrome",
            "Longest Common Prefix",
            "Implement strStr",
            "Group Anagrams",
            "Longest Substring Without Repeating Characters",
            "Longest Palindromic Substring",
            "Valid Parentheses",
            "Generate Parentheses",
            "Reverse String",
            "Reverse Words",
            "String Compression",
            "Is Subsequence",
            "Find All Anagrams",
            "Decode String",
            "Longest Repeating Character Replacement",
            "Minimum Window Substring",
            "Word Break",
            "Word Pattern",
            "Roman to Integer",
          ],
        },
        {
          id: "module-dsa-hashmap",
          title: "Hashmap (20 Problems)",
          description: "Complete 20 hashmap problems from LeetCode",
          startDate: Date.now(),
          descriptionPoints: [
            "Two Sum",
            "Group Anagrams",
            "Top K Frequent",
            "Isomorphic Strings",
            "Subarray Sum Equals K",
            "Longest Consecutive Sequence",
            "Happy Number",
            "Ransom Note",
            "Contains Duplicate",
            "Intersection of Arrays",
            "4Sum",
            "LRU Cache (important)",
            "Design Twitter (important)",
            "Encode/Decode TinyURL",
            "Insert Delete GetRandom",
            "Brick Wall",
            "Alien Dictionary (graph + hashmap)",
            "Minimum Index Sum",
            "Time-Based Key-Value Store",
            "Unique Email Addresses",
          ],
        },
        {
          id: "module-dsa-two-pointers",
          title: "Two Pointers + Sliding Window (20 Problems)",
          description: "Master two pointers and sliding window techniques",
          startDate: Date.now(),
          descriptionPoints: [
            "3Sum",
            "Container With Most Water",
            "Minimum Window Substring",
            "Longest Substring Without Repeat",
            "Longest Repeating Replacement",
            "Permutation in String",
            "Find All Anagrams",
            "Sliding Window Maximum",
            "Subarray Product < K",
            "Boats to Save People",
            "Trapping Rain Water",
            "Remove Nth Node",
            "Palindrome Linked List",
            "Middle of Linked List",
            "Sort Colors",
            "Min Size Subarray Sum",
            "Count Nice Pairs",
            "Remove Element",
            "Valid Palindrome II",
            "Rotate List",
          ],
        },
        {
          id: "module-dsa-linked-list",
          title: "Linked List (20 Problems)",
          description: "Complete 20 linked list problems from LeetCode",
          startDate: Date.now(),
          descriptionPoints: [
            "Reverse Linked List",
            "Merge Two Sorted Lists",
            "Linked List Cycle",
            "Remove Nth Node",
            "Add Two Numbers",
            "Palindrome Linked List",
            "LRU Cache",
            "Copy List with Random Pointer",
            "Reorder List",
            "Sort List",
            "Rotate List",
            "Partition List",
            "Intersection of Two Linked Lists",
            "Swap Nodes in Pairs",
            "Reverse Nodes in K-group",
            "Flatten Nested List",
            "Plus One Linked List",
            "Remove Duplicates",
            "Delete Node in Linked List",
            "Add Two Numbers II",
          ],
        },
        {
          id: "module-dsa-phase2",
          title: "Phase 2: Recursion + Trees",
          description: "Master recursion and tree algorithms",
          startDate: Date.now() + 14 * 24 * 60 * 60 * 1000,
          descriptionPoints: [
            "Recursion basics",
            "Binary trees traversal",
            "DFS/BFS on trees",
            "Binary search trees",
            "Heaps/Priority Queue",
          ],
        },
        {
          id: "module-dsa-trees",
          title: "Trees (25 Problems)",
          description: "Complete 25 tree problems from LeetCode",
          startDate: Date.now() + 14 * 24 * 60 * 60 * 1000,
          descriptionPoints: [
            "Binary Tree Inorder Traversal",
            "Preorder Traversal",
            "Postorder Traversal",
            "Level Order Traversal",
            "Maximum Depth",
            "Lowest Common Ancestor",
            "Symmetric Tree",
            "Path Sum",
            "Construct Tree from Traversal",
            "Diameter of Binary Tree",
            "Balanced Binary Tree",
            "Binary Search Tree Insert",
            "BST Delete",
            "Validate BST",
            "Convert Sorted Array to BST",
            "Kth Smallest Element",
            "Recover BST",
            "Binary Tree Zigzag",
            "Serialize/Deserialize",
            "Binary Tree Right View",
            "Invert Tree",
            "Sum Root to Leaf",
            "Count Good Nodes",
            "Binary Tree Cameras",
            "House Robber III",
          ],
        },
        {
          id: "module-dsa-phase3",
          title: "Phase 3: Graphs",
          description: "Master graph algorithms",
          startDate: Date.now() + 28 * 24 * 60 * 60 * 1000,
          descriptionPoints: [
            "BFS shortest path",
            "DFS traversal",
            "Cycle detection",
            "Topological Sort",
            "Union-Find",
          ],
        },
        {
          id: "module-dsa-graphs",
          title: "Graphs (25 Problems)",
          description: "Complete 25 graph problems from LeetCode",
          startDate: Date.now() + 28 * 24 * 60 * 60 * 1000,
          descriptionPoints: [
            "Clone Graph",
            "Course Schedule",
            "Course Schedule II",
            "Number of Islands",
            "Pacific Atlantic Water Flow",
            "Graph Valid Tree",
            "Shortest Path in Binary Matrix",
            "Network Delay Time",
            "Word Ladder",
            "Open the Lock",
            "Rotting Oranges",
            "Alien Dictionary",
            "Connected Components",
            "Evaluate Division",
            "Minimum Height Trees",
            "Reconstruct Itinerary",
            "Critical Connections",
            "Accounts Merge",
            "Is Graph Bipartite",
            "Surrounded Regions",
            "Knight Move BFS",
            "Cheapest Flights",
            "Dijkstra Algorithm",
            "Bellman-Ford Algorithm",
            "Union Find",
          ],
        },
        {
          id: "module-dsa-phase4",
          title: "Phase 4: Advanced",
          description: "Master advanced algorithms",
          startDate: Date.now() + 42 * 24 * 60 * 60 * 1000,
          descriptionPoints: [
            "Dynamic Programming (simple → medium)",
            "Tries",
            "Backtracking",
            "Greedy algorithms",
          ],
        },
        {
          id: "module-dsa-dp",
          title: "Dynamic Programming (30 Problems)",
          description: "Complete 30 DP problems from LeetCode",
          startDate: Date.now() + 42 * 24 * 60 * 60 * 1000,
          descriptionPoints: [
            "Climbing Stairs",
            "House Robber",
            "House Robber II",
            "Coin Change",
            "Coin Change II",
            "Longest Increasing Subsequence",
            "Longest Common Subsequence",
            "Edit Distance",
            "Target Sum",
            "Unique Paths",
            "Unique Paths II",
            "Decode Ways",
            "Partition Equal Subset",
            "Word Break",
            "Max Product Subarray",
            "Min Cost Climbing Stairs",
            "Jump Game",
            "Jump Game II",
            "Combination Sum",
            "Best Time Buy Sell Stock w/ Fee",
            "Longest Palindromic Subsequence",
            "Regular Expression Matching",
            "Wildcard Matching",
            "Burst Balloons",
            "Interleaving String",
            "0/1 Knapsack",
            "Rod Cutting",
            "Matrix Chain Multiplication",
            "Dice Throw",
            "Palindrome Partitioning II",
          ],
        },
        {
          id: "module-dsa-heap-greedy",
          title: "Heap + Greedy (20 Problems)",
          description: "Complete 20 heap and greedy problems from LeetCode",
          startDate: Date.now() + 56 * 24 * 60 * 60 * 1000,
          descriptionPoints: [
            "Top K Frequent",
            "Kth Largest",
            "Task Scheduler",
            "Meeting Rooms II",
            "Merge K Lists",
            "Find Median Data Stream",
            "Reorganize String",
            "IPO",
            "Hand of Straights",
            "Minimum Cost to Connect Sticks",
            "Sliding Window Maximum",
            "Least Interval",
            "Gas Station",
            "Boats to Save People",
            "Huffman Encoding",
            "Jump Game",
            "Candy",
            "Minimum Arrows Burst Balloons",
            "Maximum Subsequence Score",
            "Assign Cookies",
          ],
        },
      ],
    },
    {
      id: "branch-books",
      name: "Books",
      description: "Recommended Books for Senior Engineer Level",
      modules: [
        {
          id: "module-books-dsa",
          title: "DSA / Algorithms Books",
          description: "Books to master algorithms and data structures",
          startDate: Date.now(),
          descriptionPoints: [
            "Grokking Algorithms (beginner-friendly refresher)",
            "Algorithm Design Manual — Steven Skiena",
            "Cracking the Coding Interview",
          ],
        },
        {
          id: "module-books-system-design",
          title: "System Design Books",
          description: "Essential system design reading materials",
          startDate: Date.now(),
          descriptionPoints: [
            "Designing Data-Intensive Applications (DDIA) – must read",
            "The System Design Interview – Alex Xu (Vol 1)",
            "The System Design Interview – Alex Xu (Vol 2)",
            "Site Reliability Engineering – Google SRE Book",
          ],
        },
        {
          id: "module-books-foundations",
          title: "Computer Science Foundations",
          description: "Core CS fundamentals books",
          startDate: Date.now(),
          descriptionPoints: [
            "Operating Systems: Three Easy Pieces (OSTEP)",
            "Computer Networking: A Top-Down Approach",
            "Clean Architecture – Robert Martin",
          ],
        },
      ],
    },
  ],
};

export default function SeedPage() {
  const { user } = useAuthStore();
  const { addBranch, loadBranches } = useBranchStore();
  const { addModule, loadModules } = useModuleStore();
  const { addDescriptionPoint } = useModuleItemStore();

  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{
    type: "idle" | "success" | "error";
    message: string;
  }>({ type: "idle", message: "" });
  const [progress, setProgress] = useState({ current: 0, total: 0 });

  const handleSeed = async () => {
    if (!user) {
      setStatus({
        type: "error",
        message: "Please sign in first",
      });
      return;
    }

    setLoading(true);
    setStatus({ type: "idle", message: "Starting seed process..." });

    try {
      // Calculate total items
      let totalItems = 0;
      for (const branch of seedData.branches) {
        totalItems++; // branch
        for (const moduleData of branch.modules) {
          totalItems++; // module
          totalItems += moduleData.descriptionPoints.length; // description points
        }
      }
      setProgress({ current: 0, total: totalItems });

      let currentItem = 0;

      // Seed each branch
      for (const branchData of seedData.branches) {
        setStatus({
          type: "idle",
          message: `Creating branch: ${branchData.name}...`,
        });

        // Check if branch already exists
        await loadBranches(user.uid);
        const existingBranches = useBranchStore.getState().branches;
        const branchExists = existingBranches.some(
          (b) => b.id === branchData.id
        );

        if (!branchExists) {
          // Create branch
          await addBranch(user.uid, {
            id: branchData.id,
            name: branchData.name,
            description: branchData.description,
          });
          currentItem++;
          setProgress({ current: currentItem, total: totalItems });
        } else {
          currentItem++;
          setProgress({ current: currentItem, total: totalItems });
        }

        // Load modules to check existence
        await loadModules(user.uid, branchData.id);
        const existingModules = useModuleStore
          .getState()
          .modules.filter((m) => m.branchId === branchData.id);

        // Seed modules for this branch
        for (const moduleData of branchData.modules) {
          setStatus({
            type: "idle",
            message: `Creating module: ${moduleData.title}...`,
          });

          const moduleExists = existingModules.some(
            (m) => m.id === moduleData.id
          );

          if (!moduleExists) {
            // Create module
            await addModule(user.uid, {
              id: moduleData.id,
              branchId: branchData.id,
              title: moduleData.title,
              description: moduleData.description,
              startDate: moduleData.startDate,
              endDate: moduleData.endDate,
            });
            currentItem++;
            setProgress({ current: currentItem, total: totalItems });

            // Add description points
            for (const pointText of moduleData.descriptionPoints) {
              await addDescriptionPoint(user.uid, moduleData.id, {
                text: pointText,
                completed: false,
              });
              currentItem++;
              setProgress({ current: currentItem, total: totalItems });
            }
          } else {
            // Skip module and its points if it exists
            currentItem++;
            setProgress({ current: currentItem, total: totalItems });
            currentItem += moduleData.descriptionPoints.length;
            setProgress({ current: currentItem, total: totalItems });
          }
        }
      }

      // Reload all data
      await loadBranches(user.uid);
      await loadModules(user.uid);

      setStatus({
        type: "success",
        message: `✅ Successfully seeded ${
          seedData.branches.length
        } branches with ${seedData.branches.reduce(
          (sum, b) => sum + b.modules.length,
          0
        )} modules and ${seedData.branches.reduce(
          (sum, b) =>
            sum +
            b.modules.reduce((mSum, m) => mSum + m.descriptionPoints.length, 0),
          0
        )} description points!`,
      });
    } catch (error: any) {
      console.error("Error seeding data:", error);

      let errorMessage =
        error?.message || "Failed to seed data. Please try again.";

      // Check if it's an index error
      if (error?.message?.includes("index")) {
        errorMessage = `Firestore index required. Please click the link in the error to create it, or check the console for details. ${error.message}`;
      }

      setStatus({
        type: "error",
        message: `Error: ${errorMessage}`,
      });
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <MainLayout>
        <Card className="glass-strong premium-shadow border-[#023020]/50 bg-[#023020]/15 min-h-[280px] h-full flex flex-col">
          <CardHeader>
            <CardTitle>Seed Data</CardTitle>
            <CardDescription>Please sign in to seed data</CardDescription>
          </CardHeader>
        </Card>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold mb-2 text-[#FAF9F6] tracking-tight">
            Seed Data
          </h1>
          <p className="text-base md:text-lg text-[#FAF9F6]/70 tracking-tight">
            Populate your database with initial branches, modules, and
            description points
          </p>
        </div>

        <Card className="glass-strong premium-shadow border-[#023020]/50 bg-[#023020]/15 min-h-[280px] h-full flex flex-col">
          <CardHeader>
            <CardTitle className="text-xl md:text-2xl text-[#FAF9F6]">
              Initial Data Setup
            </CardTitle>
            <CardDescription className="text-[#FAF9F6]/70">
              This will create 3 branches with all modules and description
              points:
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-[#FAF9F6]/80">
                <span className="font-medium">1. System Design</span>
                <span className="text-[#FAF9F6]/60">
                  - 12 modules (Week 1-12 syllabus)
                </span>
              </div>
              <div className="flex items-center gap-2 text-sm text-[#FAF9F6]/80">
                <span className="font-medium">2. DSA with Problem Solving</span>
                <span className="text-[#FAF9F6]/60">
                  - 13 modules (200 LeetCode problems + phases)
                </span>
              </div>
              <div className="flex items-center gap-2 text-sm text-[#FAF9F6]/80">
                <span className="font-medium">3. Books</span>
                <span className="text-[#FAF9F6]/60">
                  - 3 modules (Recommended books)
                </span>
              </div>
            </div>

            {progress.total > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm text-[#FAF9F6]/80">
                  <span>Progress</span>
                  <span>
                    {progress.current} / {progress.total}
                  </span>
                </div>
                <div className="w-full bg-[#023020]/30 rounded-full h-2">
                  <div
                    className="bg-[#023020] h-2 rounded-full transition-all duration-300"
                    style={{
                      width: `${(progress.current / progress.total) * 100}%`,
                    }}
                  />
                </div>
              </div>
            )}

            {status.message && (
              <div
                className={`flex items-center gap-2 p-3 rounded-lg ${
                  status.type === "success"
                    ? "bg-[#023020]/30 text-[#023020] border border-[#023020]/50"
                    : status.type === "error"
                    ? "bg-red-500/20 text-red-400 border border-red-500/30"
                    : "bg-[#023020]/20 text-[#FAF9F6]/80 border border-[#023020]/30"
                }`}
              >
                {status.type === "success" ? (
                  <CheckCircle2 className="h-5 w-5" />
                ) : status.type === "error" ? (
                  <AlertCircle className="h-5 w-5" />
                ) : (
                  <Loader2 className="h-5 w-5 animate-spin" />
                )}
                <p className="text-sm font-medium">{status.message}</p>
              </div>
            )}

            <Button
              onClick={handleSeed}
              disabled={loading}
              variant="default"
              className="w-full"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Seeding Data...
                </>
              ) : (
                "Seed All Data"
              )}
            </Button>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}
