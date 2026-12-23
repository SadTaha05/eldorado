// Rules for the three text fields of an item. Sellers and admins follow the same rules.
import { englishText } from '../utils/textRules.js'

export const itemText = {
  title: englishText('Title', 3, 80),
  description: englishText('Description', 10, 2000),
  usageInfo: englishText('Usage information', 3, 300),
}
