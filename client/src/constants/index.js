export const TOPICS = [
  'Array', 'String', 'Linked List', 'Binary Search', 'Two Pointers',
  'Sliding Window', 'Stack', 'Queue', 'Hash Map', 'Tree', 'Binary Tree',
  'BST', 'Graph', 'BFS', 'DFS', 'Backtracking', 'Dynamic Programming',
  'Greedy', 'Divide & Conquer', 'Heap/Priority Queue', 'Trie',
  'Union Find', 'Segment Tree', 'Bit Manipulation', 'Math', 'Matrix',
];

export const COMPANIES = [
  'Google', 'Amazon', 'Microsoft', 'Meta', 'Apple', 'Netflix',
  'Uber', 'Airbnb', 'LinkedIn', 'Twitter', 'Salesforce', 'Adobe',
  'Bloomberg', 'Goldman Sachs', 'Stripe', 'Coinbase',
];

export const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];

export const MISTAKE_TYPES = [
  'None', 'Wrong Approach', 'Silly Bug', 'Timeout', "Couldn't Solve",
];

export const LANGUAGES = [
  'JavaScript', 'Python', 'Java', 'C++', 'Go', 'TypeScript', 'Rust',
];

export const REVISION_DAYS = [1, 3, 7, 15, 30, 60];

export const ACCENT_COLORS = [
  { id: 'violet', label: 'Violet', color: '#7c3aed' },
  { id: 'blue', label: 'Blue', color: '#2563eb' },
  { id: 'green', label: 'Green', color: '#16a34a' },
  { id: 'orange', label: 'Orange', color: '#ea580c' },
  { id: 'pink', label: 'Pink', color: '#db2777' },
  { id: 'cyan', label: 'Cyan', color: '#0891b2' },
];

export const getDifficultyBadge = (difficulty) => {
  const map = { Easy: 'badge-easy', Medium: 'badge-medium', Hard: 'badge-hard' };
  return map[difficulty] || 'badge-medium';
};

export const slugify = (title) =>
  title.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-');

export const buildLeetcodeUrl = (title) =>
  `https://leetcode.com/problems/${slugify(title)}/`;
