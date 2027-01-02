/**
 * @param {number[]} arr
 * @param {number} k
 * @return {number}
 */
var findLeastNumOfUniqueInts = function(arr, k) {
    /* 
    
        PROBLEM SOLVING.
        1. create a map to count the frequencies of each of the numbers in the array
        2. remove numbers with the smallest count first to eventually get the fewest
            number of unique integers in the array
        3. count the number of entires in the map and return its value
    
     */
    
    // map to count score of different values
    const unique_values = new Map();

    // count frequencies of all values in the array
    for (let i = 0; i < arr.length; i++) {
        unique_values.set(arr[i], (unique_values.get(arr[i]) ?? 0) + 1);
    }

    // convert unique_values map to an array to find the k number of removals to do
    const unique_values_arr = [...unique_values.entries()].sort((a, b) => a[1] - b[1]).slice(0, k);
    console.log(unique_values_arr);

    // remove the k number of unique values from the map
    let k_left = k;
    for (let i = 0; i < unique_values_arr.length; i++) {
        // if k_left is smaller than unique_values_arr[1], then modify its map entry
        // in place and decrement by k_left
        if (k_left < unique_values_arr[i][1]) {
            unique_values_arr[i][1] -= k_left;
            unique_values.set(unique_values_arr[i][0], (unique_values.get(arr[i]) ?? 0) - k_left);
            k_left -= k_left;
        } 
        
        // otherwise remove the entire unique_values_arr[i][0] entry from the map
        else {
            unique_values.delete(unique_values_arr[i][0]);
            k_left -= unique_values_arr[i][1];
        }
    }

    console.log(unique_values.entries());

    // return the least number of unique integers in arr
    return unique_values.size;
};
