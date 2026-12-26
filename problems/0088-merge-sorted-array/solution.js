/**
 * @param {number[]} nums1
 * @param {number} m
 * @param {number[]} nums2
 * @param {number} n
 * @return {void} Do not return anything, modify nums1 in-place instead.
 */
var merge = function(nums1, m, nums2, n) {
    /* 
    
        LOGIC ROADMAP.
        1. remove (pop) all the elements from nums1 based on its m
        2. remove (pop) all the elements from nums2 based on its n
        3. add (push) all of the elements from nums2 onto nums1
        4. sort all of the elements in nums1 in-place in non-decreasing order
    
     */
    
    // ESTABLISH pop counts for STEP 1 and STEP 2
    let pop_nums1 = 0;
    let pop_nums2 = 0;
    let temp_nums1 = [...nums1];
    console.log("temp_nums1 at initialization:", temp_nums1);
    console.log("nums2 at initialization:", nums2);
    
    // STEP 1
    while (pop_nums1 < nums1.length - m) {
        console.log("START OF WHILE LOOP:", "pop_nums1:", pop_nums1, "temp_nums1.length - m:", temp_nums1.length - m);
        temp_nums1.pop();
        pop_nums1++;
        console.log("END OF WHILE LOOP:", "pop_nums1:", pop_nums1, "temp_nums1.length - m:", temp_nums1.length - m);
    }
    console.log("temp_nums1 after STEP 1:", temp_nums1);

    // STEP 2
    while (pop_nums2 < nums2.length - n) {
        nums2.pop();
        pop_nums2++;
    }
    console.log("nums2 after STEP 2:", nums2);

    // STEP 3
    console.log("nums1 before STEP 3:", nums1);
    while (nums1.length > 0) {
        nums1.pop();
    }
    nums1.push(...temp_nums1);
    nums1.push(...nums2);
    nums1.concat(temp_nums1, nums2);
    console.log("nums1 after STEP 3:", nums1);

    // STEP 4
    nums1.sort((a, b) => a - b);

    // DEBUGGING
    console.log("nums1 at end:", nums1);
    console.log("nums2 at end:", nums2);
    console.log("temp_nums1 at end:", temp_nums1);
};

