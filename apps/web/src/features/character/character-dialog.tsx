import type { ReactNode } from "react";
import { Dialog, Button, Flex } from "@radix-ui/themes";
import { Form } from "radix-ui";
import { X } from "lucide-react";

interface CharacterDialogProps {
  isOpen: boolean;
  isValidateCharacterLoading: boolean;
  isSubmitDisabled: boolean;
  onClose: () => void;
  onSubmit: () => void;
  children: ReactNode;
}

const CharacterDialog = ({
  isOpen,
  isValidateCharacterLoading,
  isSubmitDisabled,
  onClose,
  onSubmit,
  children,
}: CharacterDialogProps) => {
  return (
    <Dialog.Root
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <Dialog.Content className="max-w-240! p-5! md:p-10!">
        <Flex justify={"between"}>
          <Dialog.Title size={{ initial: "7", sm: "8" }}>
            Select character
          </Dialog.Title>
          <Dialog.Close>
            <Button
              className="w-10! h-10! p-0! shadow-none! focus-visible:outline-transparent!"
              variant="outline"
              color={"gray"}
            >
              <X />
            </Button>
          </Dialog.Close>
        </Flex>

        <Dialog.Description mb={"4"}>
          Pick a character to check if your selection is correct:
        </Dialog.Description>

        <Form.Root
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit();
          }}
        >
          <Form.Field name="character" className="mb-4">
            {children}
          </Form.Field>

          <Form.Submit asChild>
            <Button
              className="max-md:w-full!"
              loading={isValidateCharacterLoading}
              disabled={isSubmitDisabled}
              size={"3"}
              radius={"full"}
            >
              Submit
            </Button>
          </Form.Submit>
        </Form.Root>
      </Dialog.Content>
    </Dialog.Root>
  );
};

export { CharacterDialog };
