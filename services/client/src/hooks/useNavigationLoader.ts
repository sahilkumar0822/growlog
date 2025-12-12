// src/hooks/useNavigationLoader.ts
import { useState } from "react";
import { useNavigate } from "react-router-dom";

export function useNavigationLoader() {
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("Loading...");
  const navigate = useNavigate();

  // Custom navigate with loader
  const navigateWithLoader = (
    to: string,
    message?: string,
    delay: number = 800 // Show loader for at least 800ms
  ) => {
    setLoadingMessage(message || "Loading...");
    setIsLoading(true);

    setTimeout(() => {
      navigate(to);
      // Small delay to see the animation complete
      setTimeout(() => setIsLoading(false), 200);
    }, delay);
  };

  return { isLoading, loadingMessage, navigateWithLoader };
}
