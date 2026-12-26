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
    // initial naive implementation of merging 2 sorted lists
    let list3 = [];

    for (let i = 0; i < list1.length; i++) {
        list3.append(list1[i]);
        list3.append(list2[i]);
    }

    // probably missing something
    return list3;
};
