import { useLayoutEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { PetalOverlay } from '../common/PetalOverlay';

export function Layout() {
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [pathname]);

  return (
    <div className="flex min-h-svh flex-col">
      <a href="#main-content" className="absolute -top-full left-gutter z-200 rounded-sm bg-forest px-5 py-3 text-ivory no-underline focus:top-3">
        Skip to main content
      </a>
      <Navbar />
      <PetalOverlay />
      <main id="main-content" className="flex-[1_0_auto]" tabIndex={-1}>
        <div key={pathname} className="animate-page-enter">
          <Outlet />
        </div>
      </main>
      <Footer />
    </div>
  );
}
