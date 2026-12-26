# 88. Merge Sorted Array

<!-- LEETRESUME:START -->
## Attempts

[Problem on LeetCode](https://leetcode.com/problems/merge-sorted-array/)

| Attempt | Date | Result | Tests passed | Language | Code |
| ---: | --- | --- | ---: | --- | --- |
| #1 | 2026-12-26 | Time Limit Exceeded | 0 / 63 | javascript | [code](attempts/2225118937.js) |
| #2 | 2026-12-26 | Wrong Answer | 0 / 63 | javascript | [code](attempts/2225119641.js) |
| #3 | 2026-12-26 | Time Limit Exceeded | 0 / 63 | javascript | [code](attempts/2225120854.js) |
| #4 | 2026-12-26 | Wrong Answer | 3 / 63 | javascript | [code](attempts/2225124541.js) |

### Attempt #1, 2026-12-26: Time Limit Exceeded

Pattern: Two pointers

Realized I forgot to decrement m and n, resulting in infinitely long while loops

### Attempt #2, 2026-12-26: Wrong Answer

Pattern: Two pointers

Naive implementation, m and n represent how many elements to keep in their respective arrays, not how many to pop(). Need to change the while loops to account for this oversight.

### Attempt #3, 2026-12-26: Time Limit Exceeded

Pattern: Two pointers

As m and n decrement to 0, then the while loops will execute infinitely, logic was not accounted for from the last attempt.

### Attempt #4, 2026-12-26: Wrong Answer

Pattern: Two pointers

Not popping out the right numbers and their right quantities. Not 100% sure why but I'll have to trace the specific test case it failed.

INPUT.
nums1 = [1,2,3,0,0,0]
m = 3
nums2 = [2,5,6]
n = 3

OUTPUT.
[0, 1, 2, 3]

EXPECTED OUTPUT.
[1, 2, 2, 3, 5, 6]
<!-- LEETRESUME:END -->
