import { useState } from "react";

interface DialogState {
  isOpen: boolean;
  openDialog: () => void;
  closeDialog: () => void;
}

const useDialog = (): DialogState => {
  const [isOpen, setIsOpen] = useState(false);

  const openDialog = () => {
    setIsOpen(true);
  };

  const closeDialog = () => {
    setIsOpen(false);
  };

  return { isOpen, openDialog, closeDialog };
};

export { useDialog };
