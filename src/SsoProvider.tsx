import { WebStorageStateStore } from "oidc-client-ts";
import { useCallback, useEffect, useSyncExternalStore } from "react";
import type { PropsWithChildren } from "react";
import { AuthProvider, useAuth } from "react-oidc-context";

export interface SsoConfig {
  issuer: string;
  clientId: string;
  redirectUri: string;
  postLogoutRedirectUri?: string;
  scope?: string;
  automaticSilentRenew?: boolean;
}

function clearSignInParams() {
  const url = new URL(window.location.href);
  for (const name of ["code", "state", "session_state", "iss"]) {
    url.searchParams.delete(name);
  }
  window.history.replaceState(window.history.state, "", url);
}

function SessionRenewal() {
  const { startSilentRenew, stopSilentRenew } = useAuth();

  useEffect(() => {
    startSilentRenew();
    return stopSilentRenew;
  }, [startSilentRenew, stopSilentRenew]);

  return null;
}

export function SsoProvider({ children, config }: PropsWithChildren<{ config: SsoConfig }>) {
  const {
    issuer,
    clientId,
    redirectUri,
    postLogoutRedirectUri,
    scope = "openid profile email",
    automaticSilentRenew = true,
  } = config;

  // Browser storage is available once the host application hydrates.
  const inBrowser = typeof window !== "undefined";
  const callbackPath = new URL(redirectUri).pathname;

  return (
    <AuthProvider
      key={JSON.stringify([issuer, clientId, redirectUri, postLogoutRedirectUri, scope])}
      authority={issuer}
      client_id={clientId}
      redirect_uri={redirectUri}
      post_logout_redirect_uri={postLogoutRedirectUri}
      response_type="code"
      response_mode="query"
      disablePKCE={false}
      scope={scope}
      automaticSilentRenew={false}
      userStore={inBrowser ? new WebStorageStateStore({ store: window.sessionStorage }) : undefined}
      stateStore={inBrowser ? new WebStorageStateStore({ store: window.sessionStorage }) : undefined}
      skipSigninCallback={!inBrowser || window.location.pathname !== callbackPath}
      onSigninCallback={clearSignInParams}
    >
      {automaticSilentRenew && <SessionRenewal />}
      {children}
    </AuthProvider>
  );
}

export function useSso() {
  const auth = useAuth();
  const subscribeToExpiry = useCallback(
    (onChange: () => void) => auth.events.addAccessTokenExpired(onChange),
    [auth.events],
  );
  const isAuthenticated = useSyncExternalStore(
    subscribeToExpiry,
    () => auth.isAuthenticated && !auth.user?.expired,
    () => false,
  );

  return { ...auth, isAuthenticated };
}
