export const projects = [
  { name: 'Field Notes', tint: '#11b4d8' },
  { name: 'Studio move', tint: '#f29d16' },
  { name: 'Autumn talks', tint: '#8b60ed' },
  { name: 'Photo archive', tint: '#fb636e' },
  { name: 'Travel', tint: '#3c9bec' },
] as const;

export const meetings = [
  {
    title: 'Cover review with Jon',
    time: '9:30 AM',
    end: '10:00 AM',
    place: 'Field Studio',
    project: projects[0],
    person: 'jon',
  },
  {
    title: 'Studio visit with Jules',
    time: '11:00 AM',
    end: '11:45 AM',
    place: 'Canal Yard',
    project: projects[1],
    person: 'jules',
  },
  {
    title: 'Lunch with Theo',
    time: '12:30 PM',
    end: '1:30 PM',
    place: 'North Gallery',
    project: projects[2],
    person: 'theo',
  },
] as const;

export const tasks = [
  { title: 'Send Maya the cover proof', when: 'Noon', project: projects[0], person: 'maya' },
  { title: 'Confirm the lift booking', when: 'Today', project: projects[1], person: 'jules' },
  { title: 'Share the speaker lineup', when: 'Tomorrow', project: projects[2], person: 'theo' },
] as const;
export const waiting = [
  { title: 'Paper samples from Maya', when: 'Tomorrow', project: projects[0], person: 'maya' },
  { title: 'New floor plan from Jules', when: 'Oct 16', project: projects[1], person: 'jules' },
] as const;
