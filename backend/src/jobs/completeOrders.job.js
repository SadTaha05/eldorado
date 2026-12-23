// Looks every 10 minutes for trades where the buyer has not answered for 72 hours. 

import { completeOldOrders } from '../services/order.service.js' 

 

export const name = 'complete old orders' 

export const everyMinutes = 10 

 

export async function run() { 

  const count = await completeOldOrders() 

  return count > 0 ? `${count} orders completed` : null 

}