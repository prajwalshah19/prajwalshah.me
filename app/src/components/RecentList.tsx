import { toPlainText } from '@portabletext/react';
import { getRecent } from '../services/recentData';
import CollectionList from './CollectionList';
import CollectionRow from './CollectionRow';

const kinds = {
  project: { label: 'Project', path: '/projects' },
  article: { label: 'Writing', path: '/articles' },
};
const monthYear = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });

const RecentList = () => (
  <CollectionList
    load={getRecent}
    label="recent work"
    allHref="/projects"
    renderItem={(item) => (
      <CollectionRow
        key={item._id}
        title={item.title}
        date={`${kinds[item._type].label} · ${monthYear.format(new Date(item.date))}`}
        href={`${kinds[item._type].path}/${item.slug}`}
        summary={item.summary && toPlainText(item.summary)}
        compact
      />
    )}
  />
);

export default RecentList;
