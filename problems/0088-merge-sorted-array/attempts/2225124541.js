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
    
    // STEP 1
    while (pop_nums1 < nums1.length - m) {
        nums1.pop();
        pop_nums1++;
    }

    // STEP 2
    while (pop_nums2 < nums2.length - n) {
        nums2.pop();
        pop_nums2++;
    }

    // STEP 3
    nums1.concat(nums1, nums2);

    // STEP 4
    nums1.sort((a, b) => a - b);  
};
