import { useCallback } from "react";
import { flushSync } from "react-dom";
import { useNavigate } from "react-router-dom";

export function useViewNavigate() {
  const navigate = useNavigate();

  return useCallback((to, options) => {
    flushSync(() => navigate(to, options));
    if (!String(to).includes("#")) {
      document.getElementById("main-content")?.focus({ preventScroll: true });
    }
  }, [navigate]);
}
