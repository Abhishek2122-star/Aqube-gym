// FRANCHISE BRANCHES
// Each entry is one card in the "Our Branches" section, next to the main branch.
//
// While a franchise is planned, keep   open: false   and the card says "Coming Soon".
// When it opens, fill in the details and change to   open: true
// The card then shows the address, timings, and Call, WhatsApp and Directions buttons.
//
// Example of an open branch:
//   {
//     id: 'branch-2',
//     open: true,
//     name: 'Area name',
//     note: 'One line about this branch.',
//     address: 'Full address',
//     timings: 'Opening hours',
//     phone: '91XXXXXXXXXX',        // country code + number, digits only
//   },
//
// To add another card, copy an entry and give it a new id.

export type Branch = {
  id: string;
  open: boolean;
  name: string;
  note: string;
  address: string;
  timings: string;
  phone: string;
};

export const FRANCHISES: Branch[] = [
  { id: 'branch-2', open: false, name: '', note: 'Location to be announced.', address: '', timings: '', phone: '' },
  { id: 'branch-3', open: false, name: '', note: 'Second upcoming location.', address: '', timings: '', phone: '' },
];
