/**
 * Simple hash-based router for mobile SPA
 * v1.2: Removed Prepare and Verify routes (merged into Solve)
 * v1.5: Added dynamic routes for history detail
 */

import { useState, useEffect } from 'react';
import { Home } from '../pages/Home';
import { Settings } from '../pages/Settings';
import { Solve } from '../pages/Solve';
import { History } from '../pages/History';
import { HistoryDetail } from '../pages/HistoryDetail';

type Route = 'home' | 'settings' | 'solve' | 'history';

export function Router() {
  const [currentRoute, setCurrentRoute] = useState<Route>('home');
  const [routeParams, setRouteParams] = useState<Record<string, string>>({});

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.slice(1);
      const [route, ...params] = hash.split('/');

      // Parse route and params
      if (route === 'history' && params.length > 0) {
        setCurrentRoute('history' as Route);
        setRouteParams({ itemId: params[0] });
      } else {
        setCurrentRoute((route as Route) || 'home');
        setRouteParams({});
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    handleHashChange();

    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Render based on route and params
  if (currentRoute === 'history' && routeParams.itemId) {
    return <HistoryDetail itemId={routeParams.itemId} />;
  }

  const routes: Record<Route, JSX.Element> = {
    home: <Home />,
    settings: <Settings />,
    solve: <Solve />,
    history: <History />
  };

  return routes[currentRoute] || <Home />;
}

export function navigate(route: Route | string) {
  window.location.hash = route;
}

export function goBack() {
  window.history.back();
}
