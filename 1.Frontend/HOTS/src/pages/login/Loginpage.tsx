import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { useAppSelector } from '@/hooks/useAppSelector';
import { useAppDispatch } from '@/hooks/useAppDispatch';
import { resetLoginAttempts } from '@/store/slices/authSlice';
import Loginform from './form/Loginform';
import Forgotpassform from './form/Forgotpassform';
import Recoveryform from './form/Recoveryform';
import Lockedaccount from './form/Lockedaccount';
import { useCatalogData } from '@/hooks/useCatalogData';
import { Loader2 } from 'lucide-react';
import { kolPilotApi } from '@/features/cineva-kol/kolPilotApi';
import { resolvePostLoginRoute } from '@/features/cineva-shared/roleLanding';
import { CinevaVendorTheme } from '@/features/cineva-shared/CinevaVendorTheme';

const Loginpage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const dispatch = useAppDispatch();
  const { isAuthenticated, isLoading: authLoading, user } = useAppSelector((state) => state.auth);
  const { serviceCatalog, isLoading: catalogLoading, fetchData } = useCatalogData();

  const [showPassword, setShowPassword] = useState(false);
  const [forgotToggle, setForgotToggle] = useState(false);
  const [recoveryToggle, setRecoveryToggle] = useState(false);
  const [lockedAccount, setLockedAccount] = useState(false);
  const [credentials, setCredentials] = useState({
    username: '',
    password: ''
  });

  // Redirect if already authenticated, but wait for catalog hydration
  useEffect(() => {
    if (!isAuthenticated || authLoading) return;

    if (serviceCatalog.length === 0 && !catalogLoading) {
      fetchData();
      return;
    }

    if (catalogLoading || serviceCatalog.length === 0) return;

    const explicitRedirect = searchParams.get('redirect');
    if (explicitRedirect) {
      navigate(explicitRedirect, { replace: true });
      return;
    }

    const controller = new AbortController();
    void kolPilotApi.canUseAdminDesk(controller.signal).then((canUseAdminDesk) => {
      if (controller.signal.aborted) return;
      navigate(resolvePostLoginRoute(user, canUseAdminDesk), { replace: true });
    });

    return () => controller.abort();
  }, [isAuthenticated, authLoading, catalogLoading, serviceCatalog.length, navigate, searchParams, fetchData, user]);

  // Update browser tab title to Cineva branding while on login
  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'Cineva — Sign In';
    return () => {
      document.title = previousTitle;
    };
  }, []);

  // Reset login attempts when toggling back to login
  useEffect(() => {
    if (!forgotToggle && !lockedAccount && !recoveryToggle) {
      dispatch(resetLoginAttempts());
    }
  }, [forgotToggle, lockedAccount, recoveryToggle, dispatch]);

  if (isAuthenticated && (catalogLoading || serviceCatalog.length === 0)) {
    return (
      <CinevaVendorTheme>
        <div className="min-h-screen w-full bg-background text-foreground flex flex-col items-center justify-center p-4">
          <div className="w-full max-w-sm bg-card border border-border p-8 rounded-2xl shadow-lg flex flex-col items-center space-y-5">
            <div className="relative">
              <div className="absolute inset-0 bg-primary/20 rounded-full animate-ping" />
              <div className="relative bg-card p-4 rounded-full shadow-inner">
                <Loader2 className="w-10 h-10 animate-spin text-primary" />
              </div>
            </div>
            <div className="text-center space-y-1.5">
              <h2 className="text-xl font-bold text-foreground">Menyiapkan Workspace Cineva</h2>
              <p className="text-muted-foreground text-sm">Mohon tunggu sebentar...</p>
            </div>
          </div>
        </div>
      </CinevaVendorTheme>
    );
  }

  return (
    <CinevaVendorTheme>
      <div className="min-h-screen w-full bg-background text-foreground flex items-center justify-center p-4 sm:p-6 lg:p-8">
        <div className="w-full max-w-md mx-auto">
          <Card
            data-cineva-login="card"
            className="w-full shadow-xl border border-border overflow-hidden bg-card"
          >
            <div className="h-1.5 w-full bg-[var(--cineva-gold)]" aria-hidden="true" />
            <CardContent className="p-6 sm:p-8">
              <div className="mb-6 text-center">
                <p className="text-2xl font-bold tracking-tight text-foreground">
                  Cineva<span className="text-[var(--cineva-gold)]">.</span>
                </p>
                <p className="mt-0.5 text-xs font-medium uppercase tracking-widest text-muted-foreground">
                  Production House &amp; Creator Workspace
                </p>
                <h1 className="mt-4 text-2xl sm:text-3xl font-bold leading-tight text-foreground">
                  Welcome Back
                </h1>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  Sign in to your Cineva account
                </p>
              </div>

              {lockedAccount ? (
                <Lockedaccount
                  showPassword={showPassword}
                  setShowPassword={setShowPassword}
                  credentials={credentials}
                  setCredentials={setCredentials}
                  setLockedAccount={setLockedAccount}
                  setForgotToggle={setForgotToggle}
                />
              ) : recoveryToggle ? (
                <Recoveryform
                  setRecoveryToggle={setRecoveryToggle}
                  setForgotToggle={setForgotToggle}
                />
              ) : forgotToggle ? (
                <Forgotpassform
                  setForgotToggle={setForgotToggle}
                  setRecoveryToggle={setRecoveryToggle}
                />
              ) : (
                <Loginform
                  showPassword={showPassword}
                  setShowPassword={setShowPassword}
                  credentials={credentials}
                  setCredentials={setCredentials}
                  setForgotToggle={setForgotToggle}
                  setLockedAccount={setLockedAccount}
                />
              )}

              <div className="mt-6 space-y-2 border-t border-border pt-4 text-center">
                <p className="text-sm text-muted-foreground">
                  Don&apos;t have an account?{' '}
                  <a
                    onClick={() => navigate('/register')}
                    className="text-primary hover:underline font-medium cursor-pointer"
                  >
                    Sign up
                  </a>
                </p>
                <p className="text-xs text-muted-foreground">
                  Need assistance? Contact Cineva Support.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </CinevaVendorTheme>
  );
};

export default Loginpage;
