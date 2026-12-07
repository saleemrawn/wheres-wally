import { useState } from "react";
import { type TError, FormError, getErrorMessages } from "../../utils/error";
import { Flex, Button, TextField, Heading, Callout } from "@radix-ui/themes";
import { Form } from "radix-ui";

interface LeaderboardFormProps {
  isAddLeaderboardTimeLoading: boolean;
  errors: TError | null;
  onSubmit: (name: string) => void | Promise<void>;
  onResetErrors: () => void;
}

const LeaderboardForm = ({
  isAddLeaderboardTimeLoading,
  errors,
  onSubmit,
  onResetErrors,
}: LeaderboardFormProps) => {
  const [name, setName] = useState("");
  const errorMessages = getErrorMessages(errors);

  return (
    <Form.Root
      onSubmit={(event) => {
        event.preventDefault();
        onResetErrors();
        onSubmit(name);
      }}
      onClearServerErrors={onResetErrors}
      className="bg-gray-200 p-10 rounded-3xl"
    >
      <Flex direction={"column"} gap={"6"}>
        <Heading as="h2" className="text-center">
          ...and made the top 10 fastest times!
        </Heading>

        {errorMessages.length > 0 && (
          <Flex direction={"column"} gap={"3"}>
            {errorMessages.map((message, index) => (
              <Callout.Root color="red" size={"1"} key={index}>
                <Callout.Text>{message}</Callout.Text>
              </Callout.Root>
            ))}
          </Flex>
        )}

        <Form.Field name="name" serverInvalid={errors instanceof FormError}>
          <Flex direction={"column"} gap={"2"} align={"center"}>
            <Form.Label className="text-center">
              Enter your name, nickname or initials
            </Form.Label>
            <Form.Message className="FormMessage" match="valueMissing">
              Please enter your name
            </Form.Message>
            <Form.Control asChild>
              <TextField.Root
                size="3"
                className="w-full"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  onResetErrors();
                }}
                required
              />
            </Form.Control>
          </Flex>
        </Form.Field>
      </Flex>
      <Flex justify={"center"}>
        <Form.Submit asChild>
          <Button
            type={"submit"}
            size={"3"}
            mt={"4"}
            loading={isAddLeaderboardTimeLoading}
          >
            Add to Leaderboard
          </Button>
        </Form.Submit>
      </Flex>
    </Form.Root>
  );
};

export { LeaderboardForm };
