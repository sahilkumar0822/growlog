import { useAuth } from "./useAuth";

/**
 * Helper hook to require authentication
 * Throws error if user is not authenticated
 */
export function useRequireAuth() {
  const { user, isLoading } = useAuth();

  if (!isLoading && !user) {
    throw new Error("Authentication required");
  }

  return { user: user!, isLoading };
}
