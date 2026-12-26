/**
 * @param {number} dividend
 * @param {number} divisor
 * @return {number}
 */
var divide = function(dividend, divisor) {
    // keep track of how many times the divisor can be subtracted into the remaining dividend
    const remaining_dividend = dividend;
    const quotient = 0;

    while (remaining_dividend - divisor >= 0) {
        // update the remaining dividend by how much the divisor subtracted into it
        remaining_dividend -= divisor;

        // increase the quotient by 1 everytime the divisor successfully subtracts into remaining dividend
        quotient++;
    }

    // return the quotient when process is completed
    return quotient;
};
