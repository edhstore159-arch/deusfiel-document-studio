# Architecture

- Keep the authentication context and its hook in `src/kenia/contexts/auth-context-state.js`, separate from the component-only provider module, so hot refresh cannot split provider and consumer context identities.