import type { ReactNode } from "react";
import { CHARACTER_ASSETS } from "./character-assets";
import { isCharacterAssetKey } from "./character-utils";
import type { Character } from "./character-types";
import { ApiError, type TError } from "../../utils/error";
import { Info } from "lucide-react";
import {
  Box,
  Flex,
  Text,
  RadioCards,
  Callout,
  Skeleton,
} from "@radix-ui/themes";

interface CharacterItemProps {
  name: string;
  token: string;
  alt: string;
  isCompleted: boolean;
}

interface CharacterListProps {
  characters: Character[];
  completedIds: Set<number>;
  selectedId: number | null;
  error: TError | null;
  isLoading: boolean;
  onSelect: (value: number) => void;
}

const CharacterItem = ({
  name,
  token,
  alt,
  isCompleted,
}: CharacterItemProps) => {
  return (
    <Flex
      direction={{ initial: "row", sm: "column" }}
      justify={{ initial: "start", sm: "center" }}
      align={"center"}
      gap={{ initial: "3", sm: "4" }}
      width={"100%"}
    >
      <Box className={isCompleted ? "opacity-30" : "opacity-100"}>
        {isCharacterAssetKey(token) && (
          <img
            src={CHARACTER_ASSETS[token]}
            alt={alt}
            className="size-12 md:size-auto"
          />
        )}
      </Box>
      <Text>{name}</Text>
    </Flex>
  );
};

const ErrorCallout = ({ children }: { children: ReactNode }) => (
  <Callout.Root color="red" className="w-full">
    <Callout.Icon>
      <Info size={16} strokeWidth={2} />
    </Callout.Icon>
    <Callout.Text>{children}</Callout.Text>
  </Callout.Root>
);

const CharacterList = ({
  characters,
  completedIds,
  selectedId,
  error,
  isLoading,
  onSelect,
}: CharacterListProps) => {
  // Check the error first: a failed fetch also leaves the list empty.
  if (error !== null) {
    const status = error instanceof ApiError ? ` (${error.status})` : "";
    return <ErrorCallout>{`${error.message}${status}`}</ErrorCallout>;
  }

  if (!isLoading && characters.length === 0) {
    return <ErrorCallout>No characters found.</ErrorCallout>;
  }

  return (
    <Skeleton loading={isLoading}>
      <Flex gap={"8"}>
        <RadioCards.Root
          className="w-full"
          variant="surface"
          size={{ initial: "1", sm: "2" }}
          gap={{ initial: "2", sm: "4" }}
          columns={{ initial: "1", sm: "3", lg: "5" }}
          value={selectedId === null ? null : String(selectedId)}
          onValueChange={(id) => onSelect(Number(id))}
        >
          {characters.map((character) => {
            const isCompleted = completedIds.has(character.id);
            return (
              <RadioCards.Item
                key={character.id}
                value={String(character.id)}
                disabled={isCompleted}
              >
                <CharacterItem
                  name={character.name}
                  token={character.imageToken}
                  alt={character.name}
                  isCompleted={isCompleted}
                />
              </RadioCards.Item>
            );
          })}
        </RadioCards.Root>
      </Flex>
    </Skeleton>
  );
};

export { CharacterList };
