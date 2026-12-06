import { useEffect } from 'react';
import { flushSync } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { prefersReducedMotion } from '../../styles/motion';

// Page change with the View Transitions API (E160): a click on an internal link
// runs the navigation inside document.startViewTransition(), so the old page
// crossfades into the new one (short fade + 12px rise, see GlobalStyles).
// Browsers without the API, reduced motion and navigate() calls from code use
// the fallback: the page content fades and rises in on mount (`pageEnter`).
// Back (browser button) sets <html data-nav="back">, so the page slides in from
// the other side. The DOM state changes at once; nothing waits for an animation.
export default function PageTransitions() {
  const navigate = useNavigate();

  useEffect(() => {
    const root = document.documentElement;
    const onPopState = () => {
      root.dataset.nav = 'back';
    };
    const onClick = event => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
      if (!link || (link.target && link.target !== '_self') || link.hasAttribute('download')) return;
      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      delete root.dataset.nav;
      const target = `${url.pathname}${url.search}${url.hash}`;
      if (target === `${window.location.pathname}${window.location.search}${window.location.hash}`) return;
      if (typeof document.startViewTransition !== 'function' || prefersReducedMotion()) return;
      event.preventDefault();
      event.stopPropagation();
      root.dataset.vt = '';
      const transition = document.startViewTransition(() => {
        flushSync(() => navigate(target));
      });
      transition.finished.finally(() => delete root.dataset.vt);
    };
    window.addEventListener('popstate', onPopState);
    document.addEventListener('click', onClick, true);
    return () => {
      window.removeEventListener('popstate', onPopState);
      document.removeEventListener('click', onClick, true);
    };
  }, [navigate]);

  return null;
}
