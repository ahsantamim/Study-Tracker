/**
 * Seed Script for Tracker App
 * This script populates Firebase with initial branches, modules, and description points
 *
 * Usage:
 * 1. Make sure Firebase is configured in .env.local
 * 2. Run: npx tsx scripts/seed-data.ts
 */

import { initializeApp } from "firebase/app";
import { getAuth, signInWithPopup, GoogleAuthProvider } from "firebase/auth";
import {
  getFirestore,
  doc,
  setDoc,
  collection,
  getDocs,
} from "firebase/firestore";

// Firebase config (should match your .env.local)
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Data structure
interface SeedBranch {
  id: string;
  name: string;
  description?: string;
  modules: SeedModule[];
}

interface SeedModule {
  id: string;
  title: string;
  description?: string;
  startDate: number;
  endDate?: number;
  descriptionPoints: string[];
}

// Seed data
const seedData: SeedBranch[] = [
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
];

async function runSeed() {
  try {
    console.log("🌱 Starting data seed...");

    // Prompt for user email (we'll use this to get userId)
    // Note: In a real scenario, you'd authenticate first
    const readline = require("readline").createInterface({
      input: process.stdin,
      output: process.stdout,
    });

    const userEmail: string = await new Promise((resolve) => {
      readline.question(
        "Enter your user email (from Firebase Auth): ",
        (email: string) => {
          readline.close();
          resolve(email);
        }
      );
    });

    if (!userEmail) {
      console.error("❌ User email is required");
      process.exit(1);
    }

    // Get user ID from email (you might need to query users collection)
    // For now, we'll create a function to get or create user
    let userId = userEmail.replace(/[^a-zA-Z0-9]/g, "_"); // Simple sanitization

    // Try to find user by email in users collection
    const usersRef = collection(db, "users");
    const usersSnap = await getDocs(usersRef);
    let foundUser = null;

    usersSnap.forEach((doc) => {
      const userData = doc.data();
      if (userData.email === userEmail) {
        foundUser = doc.id;
      }
    });

    if (foundUser) {
      userId = foundUser;
      console.log(`✅ Found existing user: ${userId}`);
    } else {
      console.log(
        `⚠️  User not found. You'll need to sign in first through the app.`
      );
      console.log(
        `   Please sign in through the app, then run this script again.`
      );
      process.exit(1);
    }

    console.log(`\n📦 Seeding data for user: ${userEmail} (${userId})\n`);

    // Seed branches and modules
    for (const branchData of seedData) {
      console.log(`📁 Creating branch: ${branchData.name}`);

      // Create branch
      const branchRef = doc(db, "users", userId, "branches", branchData.id);
      await setDoc(branchRef, {
        id: branchData.id,
        name: branchData.name,
        description: branchData.description || "",
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });

      // Create modules for this branch
      for (const moduleData of branchData.modules) {
        console.log(`  📚 Creating module: ${moduleData.title}`);

        const moduleRef = doc(db, "users", userId, "modules", moduleData.id);
        await setDoc(moduleRef, {
          id: moduleData.id,
          branchId: branchData.id,
          title: moduleData.title,
          description: moduleData.description || "",
          startDate: moduleData.startDate,
          endDate: moduleData.endDate || null,
          progress: 0,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        });

        // Create description points
        for (let i = 0; i < moduleData.descriptionPoints.length; i++) {
          const pointText = moduleData.descriptionPoints[i];
          const pointId = `desc-${moduleData.id}-${i}`;

          const pointRef = doc(
            db,
            "users",
            userId,
            "modules",
            moduleData.id,
            "descriptionPoints",
            pointId
          );

          await setDoc(pointRef, {
            id: pointId,
            text: pointText,
            completed: false,
            createdAt: Date.now(),
          });

          console.log(`    ✓ Added: ${pointText.substring(0, 50)}...`);
        }
      }

      console.log(`✅ Completed branch: ${branchData.name}\n`);
    }

    console.log("🎉 Seed completed successfully!");
    console.log(`\n📊 Summary:`);
    console.log(`   - Branches: ${seedData.length}`);
    console.log(
      `   - Total Modules: ${seedData.reduce(
        (sum, b) => sum + b.modules.length,
        0
      )}`
    );
    console.log(
      `   - Total Description Points: ${seedData.reduce(
        (sum, b) =>
          sum +
          b.modules.reduce((mSum, m) => mSum + m.descriptionPoints.length, 0),
        0
      )}`
    );
  } catch (error) {
    console.error("❌ Error seeding data:", error);
    process.exit(1);
  }
}

// Run the seed script
runSeed()
  .then(() => {
    console.log("\n✅ Script completed!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("❌ Script failed:", error);
    process.exit(1);
  });
