const parse = ym => {
   const [y, m] = ym.split('-').map(Number);
   return new Date(y, m - 1, 1);
};

export const formatMonth = (ym, lang) =>
   new Intl.DateTimeFormat(lang === 'hi' ? 'hi-IN' : 'en-US', { month: 'short', year: 'numeric' }).format(parse(ym));

/** "2 yrs 3 mos" style duration between two YYYY-MM strings (end = null means today), inclusive of both months. */
export const formatDuration = (start, end, lang) => {
   const s = parse(start);
   const e = end ? parse(end) : new Date();
   const months = (e.getFullYear() - s.getFullYear()) * 12 + (e.getMonth() - s.getMonth()) + 1;
   const y = Math.floor(months / 12);
   const m = months % 12;
   if (lang === 'hi') return [y && `${y} साल`, m && `${m} महीने`].filter(Boolean).join(' ');
   return [y && `${y} yr${y > 1 ? 's' : ''}`, m && `${m} mo${m > 1 ? 's' : ''}`].filter(Boolean).join(' ');
};
