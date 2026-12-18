import { useState } from "react";
import type { ErrorContext } from "react-oidc-context";
import { useSso } from "./SsoProvider.js";

interface SsoButtonProps {
  className?: string;
  signInLabel?: string;
  signOutLabel?: string;
}

const authErrors: Partial<Record<ErrorContext["source"], string>> = {
  signinRedirect: "Could not open sign-in. Try again.",
  signinCallback: "Sign-in could not be completed. Try again.",
  signoutRedirect: "Could not complete sign-out with the identity provider.",
  renewSilent: "Could not renew your session.",
};

export function SsoButton({ className, signInLabel = "Sign in with SSO", signOutLabel }: SsoButtonProps) {
  const auth = useSso();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const providerLogout = Boolean(auth.settings.post_logout_redirect_uri);

  async function handleClick() {
    setError("");
    setPending(true);
    try {
      if (!auth.isAuthenticated) {
        await auth.signinRedirect();
      } else if (providerLogout) {
        await auth.signoutRedirect();
      } else {
        await auth.removeUser();
      }
    } catch {
      setError(auth.isAuthenticated ? "Could not sign out. Try again." : "Could not open sign-in. Try again.");
    } finally {
      setPending(false);
    }
  }

  const isBusy = auth.isLoading || pending || Boolean(auth.activeNavigator);
  const label = auth.isAuthenticated
    ? signOutLabel ?? (providerLogout ? "Sign out" : "Sign out of this app")
    : signInLabel;
  const message = error || (auth.error && authErrors[auth.error.source]);

  return (
    <>
      <button className={className} type="button" disabled={isBusy} onClick={handleClick}>
        {isBusy ? "Please wait…" : label}
      </button>
      {!isBusy && message && <p role="alert">{message}</p>}
    </>
  );
}
