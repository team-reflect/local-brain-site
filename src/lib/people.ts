/** Fictional contacts shared by the sample network, sources and search results. */
export const people = [
  {
    id: 'maya',
    name: 'Maya Chen',
    job: 'Art director',
    org: 'Alder Press',
    project: 'Field Notes',
    context: [
      'Maya is taking your photo book to print.',
      'She reports to Nina and works with Jon.',
    ],
    note: 'Friday print slot',
    quote: ['“Could you send one PDF by noon today?', 'I’ll send the paper samples tomorrow.”'],
    next: 'Send the cover proof by noon',
  },
  {
    id: 'jon',
    name: 'Jon Bell',
    job: 'Production designer',
    org: 'Alder Press',
    project: 'Field Notes',
    context: [
      'Jon handles print production for Field Notes.',
      'He and Nina worked on last year’s edition.',
    ],
    note: 'Cover review',
    quote: [
      '“On this paper stock, leave 8 mm for the',
      'spine. I’ll double-check it in the morning.”',
    ],
    next: 'Check the spine at 9:30',
  },
  {
    id: 'nina',
    name: 'Nina Reed',
    job: 'Publisher',
    org: 'Alder Press',
    project: 'Field Notes',
    context: [
      'Nina runs the photography list at Alder Press.',
      'Maya reports to her and Jon is a colleague.',
    ],
    note: 'From Maya’s introduction notes',
    quote: [
      '“Nina would love to see your new series.',
      'Let me know if you want an introduction.”',
    ],
    next: 'Ask Maya for an introduction',
  },
  {
    id: 'jules',
    name: 'Jules Park',
    job: 'Studio manager',
    org: 'Canal Yard',
    project: 'Studio move',
    context: [
      'Jules is coordinating the move to Canal Yard.',
      'The freight lift needs to be booked in advance.',
    ],
    note: 'Studio visit',
    quote: [
      '“I can show you the studio from 11 to 11:45.',
      'I’ll send the new floor plan on Friday.”',
    ],
    next: 'Confirm the lift booking',
  },
  {
    id: 'theo',
    name: 'Theo Grant',
    job: 'Curator',
    org: 'North Gallery',
    project: 'Autumn talks',
    context: [
      'Theo is planning the autumn speaker series.',
      'You’re meeting over lunch at North Gallery.',
    ],
    note: 'Speaker lineup',
    quote: ['“Could you send the final names tomorrow?', 'We go to press at the end of the week.”'],
    next: 'Share the speaker lineup',
  },
] as const;
