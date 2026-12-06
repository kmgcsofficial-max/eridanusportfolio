import { createContext, useContext, useEffect, useState } from 'react';
const HASH = typeof SINGLE_FILE !== 'undefined' && SINGLE_FILE;
const read = () => {
  if (!HASH) return { path: location.pathname.replace(/(.)\/+$/, '$1'), anchor: location.hash.slice(1), query: location.search };
  const [full, anchor = ''] = (location.hash.slice(1) || '/').split('~');
  const [path, query = ''] = full.split('?');
  return { path, anchor, query };
};
const Ctx = createContext(null);
export const useRoute = () => useContext(Ctx);

export function navigate(to) {
  const [p, a] = to.split('#');
  history.pushState(null, '', HASH ? `#${p}${a ? '~' + a : ''}` : to);
  dispatchEvent(new Event('routechange'));
}
export function Router({ children }) {
  const [route, set] = useState(() => ({ ...read(), n: 0 }));
  useEffect(() => {
    const on = () => set(r => ({ ...read(), n: r.n + 1 }));
    addEventListener('popstate', on); addEventListener('routechange', on);
    return () => { removeEventListener('popstate', on); removeEventListener('routechange', on); };
  }, []);
  return <Ctx.Provider value={route}>{children}</Ctx.Provider>;
}
export function Link({ to, onClick, children, ...rest }) {
  const href = HASH ? '#' + to.replace('#', '~') : to;
  return <a href={href} {...rest} onClick={e => {
    onClick?.(e);
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); navigate(to);
  }}>{children}</a>;
}
