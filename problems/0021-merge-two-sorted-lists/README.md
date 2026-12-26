# 21. Merge Two Sorted Lists

<!-- LEETRESUME:START -->
## Attempts

[Problem on LeetCode](https://leetcode.com/problems/merge-two-sorted-lists/)

| Attempt | Date | Result | Tests passed | Language | Code |
| ---: | --- | --- | ---: | --- | --- |
| #1 | 2026-12-25 | Runtime Error | 0 / 208 | javascript | [code](attempts/2224975243.js) |
| #2 | 2026-12-26 | **Accepted** |  | javascript | [code](attempts/2225042504.js) |

### Attempt #1, 2026-12-25: Runtime Error

Pattern: Linked list

Initial naive attempt at merging 2 sorted lists. Honestly not very sure what happened, the runtime error says not valid value for expected return type ListNode.

**Takeaway:** It seems this probably deals with linked lists and recursion based on the topics for the problem. I'll try to approach it with this in mind in subsequent attempts

### Attempt #2, 2026-12-26: Accepted

Pattern: Linked list, Time: O(n + m), Space: O(1)

Iterative solution for Merge Two Sorted Lists (Leetcode #21).

So the idea behind this is we create a dummy head node and a current pointer starting at it. We use the dummy node to avoid special case code for initializing the output head.

1. When both list1 and list2 are non-null, compare list1.val and list2.val
2. We then attach whichever node has the smaller or equal value to current.next, and advance that list's pointer
3. Advance current to current.next
4. After the loop ends, one of the lists will be null. Attach the remaining non-null list to current.next
5. Return dummy.next

Notes on complexity analysis: For time and space complexity, n and m represent the lengths of list1 and list2 respectively.

Time Complexity: O(n+m) since each node across both lists are visited and linked once.

Space Complexity: O(1) auxiliary space since only a few pointers and a singular dummy node.

**Takeaway:** Having a good conception of ListNode helps with this type of problem greatly, especially if this is the first time you've touched DSA in JavaScript like I am.
<!-- LEETRESUME:END -->
