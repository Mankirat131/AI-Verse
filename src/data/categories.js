/*
  Static data for the "Explore the AI Universe" section.
  Keeping data in its own file keeps components clean and makes it easy
  to swap this for real API data later.
*/

const categories = [
  {
    id: 'coding',
    name: 'Coding',
    // Short one-line description shown inside each category block
    description: 'Code assistants, debuggers and AI pair programmers.',
    featured: true, // the first block renders larger than the others
  },
  {
    id: 'design',
    name: 'Design',
    description: 'UI generation, image editing and creative tools.',
  },
  {
    id: 'writing',
    name: 'Writing',
    description: 'Copywriting, editing and long-form assistants.',
  },
  {
    id: 'research',
    name: 'Research',
    description: 'Summaries, paper analysis and knowledge search.',
  },
  {
    id: 'video',
    name: 'Video',
    description: 'Editing, generation and motion tools.',
  },
  {
    id: 'marketing',
    name: 'Marketing',
    description: 'Ads, SEO, social media and campaign tools.',
  },
  {
    id: 'productivity',
    name: 'Productivity',
    description: 'Notes, automation and personal assistants.',
  },
];

export default categories;
