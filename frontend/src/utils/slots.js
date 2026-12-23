// Places in a page where other modules can add something, for example a button on the item page.
//
// A module only needs a file src/modules/<name>/slots.js:
//   export default [{ slot: 'item-actions', order: 20, component: MyButton }]
//
// Slots of the project:
//   'header'           next to the user menu, for logged-in users
//   'item-actions'     buttons on the item page;       gets the props item and reload
//   'item-info'        information on the item page;   gets the prop item
//   'profile'          parts of the public profile;    gets the props user and reload
//   'profile-actions'  small links on the profile;     gets the props user and reload
//   'order'            parts of the order page;        gets the props order and reload
const files = import.meta.glob('../modules/*/slots.js', { eager: true })
const entries = Object.values(files).flatMap((file) => file.default)

export function componentsForSlot(name) {
  return entries
    .filter((entry) => entry.slot === name)
    .sort((a, b) => a.order - b.order)
    .map((entry) => entry.component)
}
