import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAppSelector } from '@/hooks/useAppSelector';
import { hasHqAccess, isBrandUser, isKolUser } from './roleLanding';

interface RoleRouteProps {
  children: ReactNode;
}

/**
 * Guards internal HOTS routes (`/service-catalog`, `/my-tickets`, `/admin/*`, `/cineva/*`)
 * from KOL (`role_id === 5`) and Brand accounts, redirecting them to their domain landing.
 */
export function RoleRoute({ children }: RoleRouteProps) {
  const user = useAppSelector((state) => state.auth.user);
  const location = useLocation();

  if (hasHqAccess(user)) {
    return <>{children}</>;
  }

  if (isKolUser(user)) {
    if (!location.pathname.startsWith('/kol')) {
      return <Navigate to="/kol/mine" replace />;
    }
  }

  if (isBrandUser(user)) {
    if (!location.pathname.startsWith('/brand')) {
      return <Navigate to="/brand" replace />;
    }
  }

  return <>{children}</>;
}

export default RoleRoute;
