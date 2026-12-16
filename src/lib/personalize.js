// Personalised links: /?for=Razorpay&role=Senior+Full-Stack+Engineer&focus=fullstack
// Values are sanitised and only ever rendered as text.

const KEY = 'sy.visitor';
export const FOCUSES = ['fullstack', 'frontend', 'backend', 'internal'];

const FOCUS_STACK = {
   frontend: ['React', 'Redux', 'TypeScript', 'JavaScript'],
   fullstack: ['React', 'Node.js', 'Express', 'MongoDB', 'TypeScript'],
   backend: ['Node.js', 'Express', 'MongoDB', 'PostgreSQL', 'SQL', 'OAuth2.0', 'RBAC'],
   internal: ['Retool', 'Retool Workflows', 'SQL', 'PostgreSQL', 'REST APIs'],
};

const clean = (value, max) =>
   (value || '')
      .replace(/[^\p{L}\p{N} .,&'()+/#-]/gu, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, max);

const titleCase = s => (s === s.toLowerCase() ? s.replace(/\b\p{L}/gu, c => c.toUpperCase()) : s);

export const inferFocus = role => {
   const r = role.toLowerCase();
   if (/full|mern|stack/.test(r)) return 'fullstack';
   if (/front|\bui\b|react/.test(r)) return 'frontend';
   if (/back|node|api|platform/.test(r)) return 'backend';
   if (/retool|internal|tools/.test(r)) return 'internal';
   return null;
};

export function readVisitor(search = window.location.search) {
   const params = new URLSearchParams(search);
   const company = titleCase(clean(params.get('for'), 40));
   if (company) {
      const role = clean(params.get('role'), 60);
      const focusParam = params.get('focus');
      const visitor = { company, role, focus: FOCUSES.includes(focusParam) ? focusParam : inferFocus(role) };
      try {
         sessionStorage.setItem(KEY, JSON.stringify(visitor));
      } catch {
         /* ignore */
      }
      return { ...visitor, fresh: true };
   }
   try {
      const saved = JSON.parse(sessionStorage.getItem(KEY) || 'null');
      return saved?.company ? saved : null;
   } catch {
      return null;
   }
}

export const forgetVisitor = () => {
   try {
      sessionStorage.removeItem(KEY);
   } catch {
      /* ignore */
   }
};

/** Higher score = more relevant to the visitor's focus. */
export const relevance = (project, focus) => {
   if (!focus) return 0;
   const overlap = project.stack.filter(s => FOCUS_STACK[focus].includes(s)).length;
   const categoryMatch = project.category === focus || (focus === 'backend' && project.category === 'fullstack');
   return (categoryMatch ? 3 : 0) + overlap;
};

export const buildLink = ({ company, role, focus }, origin) => {
   const url = new URL('/', origin);
   if (company) url.searchParams.set('for', company);
   if (role) url.searchParams.set('role', role);
   if (focus) url.searchParams.set('focus', focus);
   return url.toString();
};
