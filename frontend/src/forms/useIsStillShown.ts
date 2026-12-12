import { useEffect, useRef } from "react";

export function useIsStillShown() {
  const isStillShown = useRef(true);

  useEffect(() => {
    isStillShown.current = true;
    return () => {
      isStillShown.current = false;
    };
  }, []);

  return isStillShown;
}
