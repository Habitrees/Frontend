export interface LoginCredentials { mobile: string; password: string; }

/** Maps to Django remember_me; the server controls cookie and JWT expiration. */
export interface LoginOptions { rememberMe: boolean; }

export interface AuthenticatedUser {
  id: number;
  phone: string;
  username: string;
  fullName: string;
}
export interface AuthenticationResult { user: AuthenticatedUser; }
export interface AuthenticationService {
  login(credentials: LoginCredentials, options: LoginOptions): Promise<AuthenticationResult>;
}
