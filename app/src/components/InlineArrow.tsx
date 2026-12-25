import { ArrowUpRight } from 'lucide-react';

// Browsers allow a line break on either side of an in-flow SVG, which strands
// punctuation on the next line. Here the only in-flow content is a word joiner,
// so the word, arrow and punctuation stay together.
const InlineArrow = () => (
  <span className="relative ml-[0.15em] pl-[0.95em]" aria-hidden="true">
    {'\u2060'}
    <ArrowUpRight className="absolute left-0 bottom-[0.1em] w-[0.95em] h-[0.95em]" />
  </span>
);

export default InlineArrow;
