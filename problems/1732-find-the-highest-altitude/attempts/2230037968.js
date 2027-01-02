/**
 * @param {number[]} gain
 * @return {number}
 */
var largestAltitude = function(gain) {
    /* 

        PROBLEM SOLVING.
        1. iterate through the entire gain array
        2. create a new array called 'altitudes' which keeps score of the changes
            in altitude the person has, whose length should be gain.length + 1
        3. use point to keep track of the individual alternate per gain[i] of change
        4. take Math.max() of altitudes array and return its {number} result

     */
    // 

    // starting variables
    let altitudes = [0];

    // add values to altitudes[] array from gain[] array
    for (let i = 0; i < gain.length; i++) {
        let new_altitude = altitudes[i] + gain[i];
        altitudes.push(new_altitude);
    }

    return Math.max(...altitudes);
};
