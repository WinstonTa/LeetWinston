# 2516. Take K of Each Character From Left and Right

<!-- LEETRESUME:START -->
## Attempts

[Problem on LeetCode](https://leetcode.com/problems/take-k-of-each-character-from-left-and-right/)

| Attempt | Date | Result | Tests passed | Language | Code |
| ---: | --- | --- | ---: | --- | --- |
| #1 | 2027-01-01 | Wrong Answer | 107 / 143 | javascript | [code](attempts/2230007207.js) |

### Attempt #1, 2027-01-01: Wrong Answer

Pattern: Sliding window

Guard clause DOES successfully work to account for insufficiently large k to evaluate the array, but overall checks on character count are not good as it returns -1 instead of the minimum minutes required.

**Takeaway:** I believe just greedily checking both sides with the pointers might not be the right approach, as uneven left right splits account for better min_minute outputs. I'll try a different approach with maximizing the window size and slide it for next attempt.
<!-- LEETRESUME:END -->
