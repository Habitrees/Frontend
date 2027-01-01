type PasswordCredentialConstructor = new (data: {
  id: string;
  password: string;
}) => Credential;

// Only the browser decides whether to offer saving or updating the password.
export async function offerPasswordSave(mobile: string, password: string) {
  try {
    const { PasswordCredential } = window as Window & {
      PasswordCredential?: PasswordCredentialConstructor;
    };
    if (!window.isSecureContext || window.top !== window || !PasswordCredential ||
        !navigator.credentials?.store) return;

    await navigator.credentials.store(new PasswordCredential({ id: mobile, password }));
  } catch {
    // Password manager restrictions must never interrupt a successful sign-in.
  }
}
