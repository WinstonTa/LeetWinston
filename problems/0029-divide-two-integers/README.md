# 29. Divide Two Integers

<!-- LEETRESUME:START -->
## Attempts

[Problem on LeetCode](https://leetcode.com/problems/divide-two-integers/)

| Attempt | Date | Result | Tests passed | Language | Code |
| ---: | --- | --- | ---: | --- | --- |
| #1 | 2026-12-25 | Runtime Error | 0 / 994 | javascript | [code](attempts/2224874248.js) |
| #2 | 2026-12-25 | Time Limit Exceeded | 1 / 994 | javascript | [code](attempts/2224875751.js) |
| #3 | 2026-12-25 | **Accepted** |  | javascript | [code](attempts/2224888557.js) |

### Attempt #1, 2026-12-25: Runtime Error

Pattern: Math

Forgot that you can not mutate constant variables in JavaScript, will change the remaining_dividend into a "let" variable for next run

**Takeaway:** Beware what types of variables you put into JavaScript code

### Attempt #2, 2026-12-25: Time Limit Exceeded

Pattern: Math

Not 100% sure to be honest. I think the while loop is messing with the problem to give me a "Time Limit Exceeded" problem. I'll have to see why the while loop does not close out successfully here.

**Takeaway:** Be careful of using while loops in general.

### Attempt #3, 2026-12-25: Accepted

Pattern: Math, Time: O(log^2(n)) or O(log(n/d) * log(n)), Space: O(1)

Fixes from the comments worked wonderfully. Will try to be less naive in future problems when it comes to accounting for different ways math can be screwed up through JavaScript.

**Takeaway:** Beware the edge cases that are possible in math and division, especially for problems that ask for repeated subtraction such as this one.
<!-- LEETRESUME:END -->
