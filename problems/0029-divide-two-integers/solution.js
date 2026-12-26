/**
 * @param {number} dividend
 * @param {number} divisor
 * @return {number}
 */
var divide = function(dividend, divisor) {
    /*

    REALIZATIONS on ATTEMPT #3:

    Overall, just naive way of solving the problem. Not bad for an initial attempt but several critical considerations forgotten while trying to solve this.

    - Implementation needs to account for dividing by 0 errors.
    - Needs to work on negative numbers. ATTEMPT #2 causes negative numbers to fail completely or enter an infinite loop.
        - Negative dividend, positive divisor: (-10 / 3) returns -13 by (remaining_dividend - divisor), which is less than 0, so the loop does not run and returns 0 instead of -3
        - both negative: (-10 / -3) gives -10 - (-3) is -7, which is less than 0, returning 0 instead of 3
        - positive dividend, negative divisor: (10 / -3) gives 10 - (-3) is 13 >= 0 and subtracting -3 actually adds 3, which creates an infinite loop
    - Too slow for large numbers. Technically speaking, subtracting one divisor at a time takes dividend / divisor steps. If dividends are extremely large like 2_000_000_000 and divisor is 1, it will take billions of iterations and time out. Subtracting doubled multiples of divisor (through bit shifting) would make it much faster.

    PLANNED FIXES:
    - normalize the sign up front
    - work with positive magnitudes (same sign values)
    - double subtracted chunk when possible through bit shifting

    */

    // handle divide by 0 errors
    if (divisor === 0) {
        throw new RangeError("Division by 0");
    }

    // handle special worst case scenario of dividing by maximum negative integer by -1
    const INT_MAX = 2147483647;
    const INT_MIN = -2147483648;
    if (dividend === INT_MIN && divisor == -1) {
        return INT_MAX;
    }

    // handle negative number division
    // normalize dividend and divisor, and establish if negative number dividing involved
    const isNegative = (dividend < 0) !== (divisor < 0);
    let remaining_dividend = Math.abs(dividend);
    let norm_divisor = Math.abs(divisor);
    let quotient = 0;


    while (remaining_dividend >= norm_divisor) {
        // increase the amount of divides we can do into the remaining dividend while
        // we're shielded from JS overflow
        let temp_divisor = norm_divisor;
        let multiple = 1;

        // double temp_divisor while we're safe from JS overflow values
        while (remaining_dividend >= (temp_divisor + temp_divisor) && (temp_divisor + temp_divisor) > temp_divisor) {
            // double temp_divisor and multiple, expressed as adding its value onto itself
            temp_divisor += temp_divisor;
            multiple += multiple;
        }

        remaining_dividend -= temp_divisor;
        quotient += multiple;
    }

    // return the negative quotient if isNegative is true, otherwise return 
    //   positive quotient
    return isNegative ? -quotient : quotient;
};
