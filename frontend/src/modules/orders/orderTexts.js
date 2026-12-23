// All texts of the order process in one place 

export const ORDER_STATUS = { 

  PENDING: { label: 'Waiting for the seller', type: 'warning' }, 

  ACCEPTED: { label: 'Accepted', type: 'primary' }, 

  HANDED_OVER: { label: 'Handed over', type: 'primary' }, 

  COMPLETED: { label: 'Complete', type: 'success' }, 

  REJECTED: { label: 'Not accepted', type: 'info' }, 

  CANCELLED: { label: 'Cancelled', type: 'info' }, 

  DISPUTED: { label: 'Problem reported', type: 'danger' }, 

} 

 

// What each entry of the timeline says 

export const TIMELINE_TEXT = { 

  PENDING: 'Request sent', 

  ACCEPTED: 'Request accepted', 

  HANDED_OVER: 'Item handed over', 

  COMPLETED: 'Trade complete', 

  REJECTED: 'Request not accepted', 

  CANCELLED: 'Order cancelled', 

  DISPUTED: 'Problem reported', 

} 

 

// Tells each person what to do next 

export function nextStepText({ status, role, buyer, seller, meetupPoint }) { 

  const texts = { 

    'buyer PENDING': `Wait for the answer of ${seller.name}. You can still change or cancel your request.`, 

    'seller PENDING': `${buyer.name} waits for your answer.`, 

    'buyer ACCEPTED': `Meet ${seller.name} at the meet-up point. Check the item first, then pay.`, 

    'seller ACCEPTED': `Bring the item to: ${meetupPoint.name}. Press "Handed over" after the buyer has the item.`, 

    'buyer HANDED_OVER': 'Is everything as described? Then confirm. After 72 hours the trade is completed automatically.', 

    'seller HANDED_OVER': `${buyer.name} checks the item and confirms. After 72 hours the trade is completed automatically.`, 

    'buyer DISPUTED': 'An admin reads the history and decides. You get a message.', 

    'seller DISPUTED': 'An admin reads the history and decides. You get a message.', 

    'admin DISPUTED': 'Read the history, talk to both sides if necessary, and decide.', 

  } 

  return texts[`${role} ${status}`] ?? '' 

} 

 

// One button for each step. "ask" is the question before the step: 

//   confirm: only yes or no.   reason: the user must write a text. 

export const STEPS = { 

  accept: { 

    label: 'Accept request', 

    kind: 'gold', 

    ask: 'confirm', 

    title: 'Accept this request?', 

    text: 'The item is reserved for this buyer. All other requests for it are rejected.', 

    done: 'Accepted. The item is reserved.', 

  }, 

  reject: { 

    label: 'Reject', 

    ask: 'confirm', 

    title: 'Reject this request?', 

    text: 'The buyer gets a message. Your item stays on sale.', 

    done: 'Request rejected.', 

  }, 

  handover: { 

    label: 'Handed over', 

    kind: 'gold', 

    ask: 'confirm', 

    title: 'Did you give the item to the buyer?', 

    text: 'Press this only after the buyer has the item and has paid you.', 

    done: 'Done. The buyer confirms now.', 

  }, 

  confirm: { 

    label: 'Confirm: everything is fine', 

    kind: 'gold', 

    ask: 'confirm', 

    title: 'Is everything as described?', 

    text: 'The trade is complete after this. You cannot report a problem any more.', 

    done: 'The trade is complete. Enjoy your find!', 

  }, 

  dispute: { 

    label: 'Report a problem', 

    ask: 'reason', 

    title: 'What is the problem?', 

    text: 'An admin reads this and decides. The seller can also read it.', 

    done: 'Sent. An admin will decide.', 

  }, 

  cancel: { 

    label: 'Cancel order', 

    ask: 'reason', 

    title: 'Cancel this order?', 

    text: 'The other side already counts on this trade. Write the reason.', 

    done: 'Order cancelled.', 

  }, 

  complete: { 

    label: 'The seller is right', 

    ask: 'reason', 

    title: 'Complete this trade?', 

    text: 'The item becomes sold. Both sides read your explanation.', 

    done: 'Decided: the trade is complete.', 

  }, 

  refund: { 

    label: 'The buyer is right', 

    ask: 'reason', 

    title: 'Cancel this trade?', 

    text: 'The item goes back on sale. Both sides read your explanation.', 

    done: 'Decided: the trade is cancelled.', 

  }, 

}