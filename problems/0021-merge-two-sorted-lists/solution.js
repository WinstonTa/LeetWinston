/**
 * Definition for singly-linked list.
 * function ListNode(val, next) {
 *     this.val = (val===undefined ? 0 : val)
 *     this.next = (next===undefined ? null : next)
 * }
 */
/**
 * @param {ListNode} list1
 * @param {ListNode} list2
 * @return {ListNode}
 */
var mergeTwoLists = function(list1, list2) {
    // create a dummy head node for the ListNodes
    const dummy_head_node = new ListNode(0);
    let current_node = dummy_head_node;

    // while the first and second lists aren't null, try to add values to the current
    // linked list
    while (list1 !== null && list2 !== null) {
        // handle list1
        if (list1.val <= list2.val) {
            current_node.next = list1;
            list1 = list1.next;
        } 
        
        // handle list2
        else {
            current_node.next = list2;
            list2 = list2.next;
        }

        // keep appending values to the current list
        current_node = current_node.next;
    }

    // keep iterating through list1 and list2
    current_node.next = list1 !== null ? list1 : list2;

    // return the merged sorted list with both list1 and list2
    return dummy_head_node.next;
};
