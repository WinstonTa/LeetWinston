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
    
    // variables for counting character frequency
    let a_count = 0;
    let b_count = 0;
    let c_count = 0;

    // count the frequency of each character in string s using two-pointers
    let left_pointer = 0;
    let right_pointer = s.length - 1;

    // minimum number of minutes needed to take at least k of each character
    let min_minutes = 0;

    // helper functions for checking k characters in string s
    function pointer_change(direction, char) {
        if (direction === "left" && char === "a") {
            a_count++;
            left_pointer++;
            min_minutes++;
        } else if (direction === "left" && char === "b") {
            b_count++;
            left_pointer++;
            min_minutes++;
        } else if (direction === "left" && char === "c") {
            c_count++;
            left_pointer++;
            min_minutes++;
        } else if (direction === "right" && char === "a") {
            a_count++;
            right_pointer--;
            min_minutes++;
        } else if (direction === "right" && char === "b") {
            b_count++;
            right_pointer--;
            min_minutes++;
        } else if (direction === "right" && char === "c") {
            c_count++;
            right_pointer--;
            min_minutes++;
        } else {
            console.log("Invalid parameter config");
        }
    }

    function pointer_value(direction) {
        let pointer_value = s[left_pointer];
        if (direction === "left") {
            pointer_value = s[left_pointer];
        } else if (direction === "right") {
            pointer_value = s[right_pointer];
        } else {
            console.log("Invalid pointer_value() direction");
        }
        return pointer_value;
    }

    function check_characters(direction) {
        switch (pointer_value(direction)) {
            case "a":
                pointer_change(direction, "a");
                break;
            case "b":
                pointer_change(direction, "b");
                break;
            case "c":
                pointer_change(direction, "c");
                break;

        }
    }

    // guard clause to check parameter k is a non-negative integer
    if (!Number.isInteger(k) || k < 0) {
        throw new TypeError('Parameter k must be a non-negative integer.');
    }

    
    // check if it's possible to take k of each char from left and right
    while (left_pointer <= right_pointer && Math.max(a_count, b_count, c_count) < k) {
        // left pointer
        check_characters("left");

        // right pointer
        check_characters("right");

    }

    // guard clause to check if minimum # of char not met (return -1)
    if (Math.min(a_count, b_count, c_count) < k) {
        return -1;
    }

    return min_minutes;
};
