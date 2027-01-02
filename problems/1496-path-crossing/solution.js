/**
 * @param {string} path
 * @return {boolean}
 */
var isPathCrossing = function(path) {
    /* 

        PROBLEM SOLVING.
        1. create set points() to store all traveled points for checking
        2. create a helper function update_position() to change coordinates
            based on path letters provided ('N', 'S', 'E', 'W') and update points()
        3. use a for loop to check current coordinate's keys to entire set for duplicate
            keys, which immediately terminates search and returns false. Otherwise,
            return true if entire path consists of unique points.

     */
    
    // initial starting points
    const visitedPoints = new Set();
    let current_position = [0, 0];

    // add initial (0, 0) position to the set
    visitedPoints.add(`${current_position[0]},${current_position[1]}`);

    // helper function update_position()
    function update_position(pos, direction) {
        switch(direction) {
            case 'N':
                pos[1] += 1;
                break;
            case 'S':
                pos[1] -= 1;
                break;
            case 'E':
                pos[0] += 1;
                break;
            case 'W':
                pos[0] -= 1;
                break;
        }
    }

    // for loop to check coordinate keys in the set for duplicate entries
    for (let i = 0; i < path.length; i++) {
        // update position based on path[i] direction
        update_position(current_position, path[i])
        const key = `${current_position[0]},${current_position[1]}`;

        // if vistedPoints() set already has coordinate key, immediately termiante
        // pathfinding and return false
        if (visitedPoints.has(key)) {
            return true;
        }

        visitedPoints.add(key);
    }

    return false;
};
