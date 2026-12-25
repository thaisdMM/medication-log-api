import { useRef, useState } from "react";
import { flushSync } from "react-dom";

export function useConfirmation() {
  const buttonThatOpensConfirmation = useRef<HTMLButtonElement>(null);
  const [isConfirming, setIsConfirming] = useState(false);

  function openConfirmation() {
    setIsConfirming(true);
  }

  function cancelConfirmation() {
    flushSync(() => setIsConfirming(false));
    buttonThatOpensConfirmation.current?.focus();
  }

  return {
    isConfirming,
    openConfirmation,
    cancelConfirmation,
    buttonThatOpensConfirmation,
  };
}
