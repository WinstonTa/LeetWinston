/**
 * @param {string} s
 * @param {number} k
 * @return {number}
 */
var takeCharacters = function(s, k) {
    /* 
    
        PROBLEM SOLVING PLAN.
        1. Count the frequency of each character to see if it's possible to solve,
            return -1 if it's not immediately solvable
        2. If we take x characters from the left side, we need to take a minimum
            of k-x characters from the right side

     */
    
    // edge cases for invalid k through guard clauses
    if (!Number.isInteger(k) || k < 0) {
        throw new TypeError('Parameter k must be a non-negative integer.');
    }
    if (k === 0) return 0;

    // variables for counting character frequency
    const char_counts = {a: 0, b: 0, c: 0};
    for (const ch of s) {
        char_counts[ch]++;
    }

    // guard clause to check if minimum # of char not met (return -1)
    if (char_counts.a < k || char_counts.b < k || char_counts.c < k) {
        return -1;
    }

    // max allowed characters for k
    const maxAllowed = {
        a: char_counts.a - k,
        b: char_counts.b - k,
        c: char_counts.c - k,
    };

    // attempt to maximize middle window of characters to give
    // minimum amount of space outside of windows to satisfy character counts
    // according to minimum value of k
    const windowCount = {a: 0, b: 0, c: 0,};
    let left = 0;
    let maxWindow = 0;

    for (let right = 0; right < s.length; right++) {
        windowCount[s[right]]++;

        while (
            windowCount.a > maxAllowed.a ||
            windowCount.b > maxAllowed.b ||
            windowCount.c > maxAllowed.c
        ) {
            windowCount[s[left]]--;
            left++;
        }

        maxWindow = Math.max(maxWindow, right - left + 1);
    }

    return s.length - maxWindow;
};
