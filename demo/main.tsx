import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { SsoButton } from "../src/SsoButton.js";
import { SsoProvider, useSso } from "../src/SsoProvider.js";
import type { SsoConfig } from "../src/SsoProvider.js";
import "./styles.css";

const secondApp = import.meta.env.MODE === "second";
const appName = secondApp ? "App B" : "App A";
const otherApp = secondApp ? "App A" : "App B";
const otherAppUrl = secondApp ? "http://127.0.0.1:5173/" : "http://127.0.0.1:5174/";
const origin = window.location.origin;

const config: SsoConfig = {
  issuer: "http://127.0.0.1:8080/realms/react-sso",
  clientId: secondApp ? "react-sso-secondary" : "react-sso-primary",
  redirectUri: `${origin}/auth/callback`,
  postLogoutRedirectUri: `${origin}/`,
};

function App() {
  const auth = useSso();
  const profile = auth.isAuthenticated ? auth.user?.profile : undefined;
  const status = auth.isLoading ? "Checking your session" : profile ? "Signed in" : "Signed out";

  return (
    <main className="lab">
      <header className="lab-header">
        <span>React SSO lab</span>
        <a href={otherAppUrl} target="_blank" rel="noreferrer">Open {otherApp} ↗</a>
      </header>

      <section className="panel" aria-labelledby="app-title">
        <p className="status" role="status" data-signed-in={Boolean(profile)}>{status}</p>
        <h1 id="app-title">{appName}</h1>

        {profile ? (
          <div className="profile">
            <strong>{profile.name || profile.preferred_username || profile.email || profile.sub}</strong>
            {profile.email && profile.email !== profile.name && <span>{profile.email}</span>}
          </div>
        ) : (
          <p className="description">Use your Keycloak account to sign in.</p>
        )}

        <SsoButton className="sso-button" />
      </section>

      <p className="footnote">To test single sign-on, sign in here and then open {otherApp} in the same browser.</p>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <SsoProvider config={config}>
      <App />
    </SsoProvider>
  </StrictMode>,
);
