import { useEffect, useEffectEvent, useState, useRef } from "react";
import { useApiQuery } from "../../hooks/use-api-query";
import { getCharacters } from "../character/character-service";
import { getViewerImages } from "../viewer/viewer-service";
import { useGameRunning } from "../../context/game-state-context";
import { Viewer } from "../viewer/viewer";
import { CharacterDialog } from "../character/character-dialog";
import { CharacterList } from "../character/character-list";
import { useValidateCharacter } from "../character/use-validate-character";
import { useCompletedCharacters } from "../character/use-completed-characters";
import { TimerDisplay } from "../timer-display/timer-display";
import { RoundDisplay } from "../round/round-display";
import { RoundCompleteDialog } from "../round/round-complete-dialog";
import { GameCompleteDialog } from "./game-complete-dialog";
import { LeaderboardForm } from "../leaderboard/leaderboard-form";
import { useAddLeaderboardTime } from "../leaderboard/use-add-leaderboard-time";
import { useGameSession } from "./use-game-session";
import { getRoundOutcome } from "./game-utils";
import { useDialog } from "../../hooks/use-dialog";
import { useViewerTransform } from "../viewer/use-viewer-transform";
import { useViewerMarkers } from "../viewer/use-viewer-markers";
import { Callout, Flex } from "@radix-ui/themes";
import { Loading } from "../../components/loading.tsx";
import type { Coordinate } from "../viewer/viewer-types.ts";
import { Info } from "lucide-react";

const Game = () => {
  const [currentRound, setCurrentRound] = useState(1);
  // Keys the timer, so "Play again" remounts it from zero
  const [gameNumber, setGameNumber] = useState(1);

  // Fetched once per game: each illustration is one round
  const {
    data: images,
    isLoading: isViewerLoading,
    error: imagesError,
  } = useApiQuery(getViewerImages, []);
  const totalRounds = images.length;
  const image = images[currentRound - 1];
  // Start the session and clock only once there is something to play
  const canPlay = !isViewerLoading && totalRounds > 0;

  const {
    isOpen: isCharacterDialogOpen,
    openDialog: openCharacterDialog,
    closeDialog: closeCharacterDialog,
  } = useDialog();

  const {
    isOpen: isRoundCompleteDialogOpen,
    openDialog: openRoundCompleteDialog,
    closeDialog: closeRoundCompleteDialog,
  } = useDialog();

  const {
    isOpen: isGameCompleteDialogOpen,
    openDialog: openGameCompleteDialog,
    closeDialog: closeGameCompleteDialog,
  } = useDialog();

  const {
    data: characters,
    isLoading: isCharactersLoading,
    error: charactersError,
  } = useApiQuery(getCharacters, []);

  const { isLoading: isValidateCharacterLoading, validate } =
    useValidateCharacter();

  const { completedIds, addCompletedId, resetCompletedIds } =
    useCompletedCharacters();

  const {
    isLoading: isAddLeaderboardTimeLoading,
    error: addLeaderboardTimeError,
    addLeaderboardTime,
    resetError,
  } = useAddLeaderboardTime();

  const {
    gameId,
    result,
    error: gameSessionError,
    startGame,
    finishGame,
  } = useGameSession();
  const { transformRef, resetViewer } = useViewerTransform();
  const { markers, addMarker, resetMarkers } = useViewerMarkers();
  const [selectedCharacter, setSelectedCharacter] = useState<number | null>(
    null,
  );
  const [selectedCoordinates, setSelectedCoordinates] =
    useState<Coordinate | null>(null);

  const totalCharacters = characters.length;
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const isTopTen = result?.isTopTen ?? false;
  const isClockRunning = canPlay && !isGameCompleteDialogOpen;

  useGameRunning(canPlay);

  // An effect event, so the session starts when canPlay turns true rather
  // than whenever startGame changes identity
  const startSession = useEffectEvent(() => {
    startGame();
  });

  useEffect(() => {
    if (canPlay) startSession();
  }, [canPlay]);

  useEffect(() => {
    return () => clearTimeout(timeoutRef.current);
  }, []);

  // The character list is controlled, so clearing the choice here stops a
  // previous pick from being resubmitted the next time the dialog opens.
  const handleCharacterDialogClose = () => {
    closeCharacterDialog();
    setSelectedCharacter(null);
  };

  const handleRoundComplete = () => {
    openRoundCompleteDialog();
    resetViewer();
    resetMarkers();
  };

  const handleGameComplete = () => {
    finishGame();
    openGameCompleteDialog();
  };

  const handleValidate = async () => {
    if (
      selectedCharacter === null ||
      selectedCoordinates === null ||
      image === undefined ||
      gameId === null
    )
      return;

    const validatedId = await validate({
      coordinates: selectedCoordinates,
      characterId: selectedCharacter,
      illustrationId: image.id,
      gameId,
    });

    if (validatedId !== null) {
      addMarker(selectedCoordinates);
      addCompletedId(validatedId);

      const outcome = getRoundOutcome({
        completedIds,
        foundId: validatedId,
        totalCharacters,
        currentRound,
        totalRounds,
      });
      if (outcome === "round-complete") handleRoundComplete();
      if (outcome === "game-complete") handleGameComplete();
    }

    handleCharacterDialogClose();
  };

  const handleNextRound = () => {
    closeRoundCompleteDialog();

    timeoutRef.current = setTimeout(() => {
      setCurrentRound((round) => round + 1);
      resetCompletedIds();
    }, 300);
  };

  const handlePlayAgain = () => {
    resetViewer();
    resetCompletedIds();
    setCurrentRound(1);
    setGameNumber((game) => game + 1);
    resetMarkers();
    closeGameCompleteDialog();
    startGame();
  };

  const handleLeaderboardSubmit = async (name: string) => {
    if (gameId === null) return;
    await addLeaderboardTime({ name, gameId });
  };

  if (!isViewerLoading && !canPlay) {
    const reason = imagesError?.message ?? "no illustrations were found";
    return (
      <Callout.Root color="red" m={"4"}>
        <Callout.Icon>
          <Info />
        </Callout.Icon>
        <Callout.Text>{`The game can't be played right now: ${reason}`}</Callout.Text>
      </Callout.Root>
    );
  }

  return (
    <>
      <Loading isLoading={isViewerLoading} />

      <Flex className="bg-blue-400 py-1  md:py-2">
        <TimerDisplay key={gameNumber} isRunning={isClockRunning} />
        <RoundDisplay currentRound={currentRound} totalRounds={totalRounds} />
      </Flex>

      {image && (
        <Viewer
          token={image.imageToken}
          markers={markers}
          ref={transformRef}
          onClick={(coords) => {
            setSelectedCoordinates(coords);
            openCharacterDialog();
          }}
        />
      )}

      <CharacterDialog
        isOpen={isCharacterDialogOpen}
        isValidateCharacterLoading={isValidateCharacterLoading}
        isSubmitDisabled={selectedCharacter === null}
        onClose={handleCharacterDialogClose}
        onSubmit={handleValidate}
      >
        <CharacterList
          characters={characters}
          completedIds={completedIds}
          selectedId={selectedCharacter}
          error={charactersError}
          isLoading={isCharactersLoading}
          onSelect={setSelectedCharacter}
        />
      </CharacterDialog>

      <RoundCompleteDialog
        isOpen={isRoundCompleteDialogOpen}
        currentRound={currentRound}
        onNextRound={handleNextRound}
      />

      <GameCompleteDialog
        isOpen={isGameCompleteDialogOpen}
        timeMs={result?.timeMs ?? null}
        hasTimeError={gameSessionError !== null}
        onPlayAgain={handlePlayAgain}
      >
        {isTopTen ? (
          <LeaderboardForm
            isAddLeaderboardTimeLoading={isAddLeaderboardTimeLoading}
            errors={addLeaderboardTimeError}
            onSubmit={handleLeaderboardSubmit}
            onResetErrors={resetError}
          />
        ) : null}
      </GameCompleteDialog>
    </>
  );
};

export { Game };
