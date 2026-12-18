# React SSO

`@footprint/react-sso` is a portable React 18 and 19 component for browser-based OpenID Connect (OIDC) sign-in. It uses Authorization Code with PKCE (S256), keeps the browser session in `sessionStorage`, and reads the issuer, client ID, and redirects from the host application. The demo uses free, open-source Keycloak and two independent client registrations.

## Try single sign-on locally

Use Node.js 22.12+ and Docker Compose. Start the test identity provider from this checkout.

```sh
docker compose up -d
```

When the [discovery document](http://127.0.0.1:8080/realms/react-sso/.well-known/openid-configuration) responds, start App A.

```sh
npm ci
npm run dev
```

Start App B in a second terminal from the same checkout.

```sh
npm run dev:second
```

1. Open [App A](http://127.0.0.1:5173/) and click **Sign in with SSO**. Use `sso-demo` / `sso-demo-local`.
2. Open [App B](http://127.0.0.1:5174/) in the same browser and click **Sign in with SSO**. Keycloak reuses the browser session and sends you back to App B without a second password prompt.
3. Reload App B to check session restoration, then click **Sign out** to end the Keycloak session. Click **Sign in with SSO** again to confirm Keycloak prompts for credentials.

Run `docker compose down` to stop the test server. The seeded credentials are for local development.

### Run Keycloak with Java

On macOS or Linux with OpenJDK 25, download and extract [Keycloak 26.8.3](https://www.keycloak.org/downloads). Point `SSO_KEYCLOAK_DIR` to the extracted directory and run the following from this checkout.

```sh
SSO_KEYCLOAK_DIR=/absolute/path/to/keycloak-26.8.3
mkdir -p "$SSO_KEYCLOAK_DIR/data/import"
cp keycloak/react-sso-realm.json "$SSO_KEYCLOAK_DIR/data/import/"
"$SSO_KEYCLOAK_DIR/bin/kc.sh" start-dev --import-realm \
  --http-host=127.0.0.1 --hostname=http://127.0.0.1:8080
```

## Use it in another React app

From this project, run `npm ci` followed by `npm pack`. In the consuming app, install the generated `footprint-react-sso-0.1.0.tgz` with `npm install /path/to/footprint-react-sso-0.1.0.tgz`. Use your app's dependency and release workflow to distribute a pinned version internally.

```tsx
import { SsoButton, SsoProvider } from "@footprint/react-sso";
import type { SsoConfig } from "@footprint/react-sso";

const sso: SsoConfig = {
  issuer: "https://id.example.com/realms/employees",
  clientId: "employee-portal",
  redirectUri: "https://portal.example.com/auth/callback",
  postLogoutRedirectUri: "https://portal.example.com/",
};

export default function App() {
  return (
    <SsoProvider config={sso}>
      <SsoButton />
    </SsoProvider>
  );
}
```

- Create a public SPA client per app in the same issuer to share the provider's browser session. Enable Authorization Code with PKCE S256, register exact callback and logout URLs, and allow the app origin for token endpoint CORS. Serve deployed apps and the issuer over HTTPS. A public SPA client has no client secret.
- Render the provider on the callback URL, too. For a static SPA, configure your host to serve the app shell at `/auth/callback`. In a framework with server rendering, mount the provider in your client component tree. Your app controls navigation and access to its pages.
- OIDC discovery supplies the provider endpoints. An alternative provider needs a public browser client, redirect-based sign-in, and browser access to discovery and token endpoints. Configure `postLogoutRedirectUri` when the provider supports OIDC RP-Initiated Logout. Without it, the button clears the local app session. An already-open app can retain its issued access token until expiration.
- `useSso()` exposes `isLoading`, `isAuthenticated`, `user`, `error`, and redirect methods for custom UI. Automatic renewal uses a refresh token when the provider issues one. Set `automaticSilentRenew: false` for a provider that does not issue refresh tokens to SPAs, and prompt for sign-in when the session expires. Have the API validate access tokens and enforce authorization on the server.

Run `npm run build` to type-check the project and build both the library and demo.

[Keycloak setup](https://www.keycloak.org/getting-started/getting-started-docker) · [React OIDC Context](https://github.com/authts/react-oidc-context) · [OAuth security best practices](https://www.rfc-editor.org/rfc/rfc9700.html)
