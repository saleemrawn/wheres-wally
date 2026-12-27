import { useGameState } from "../context/game-state-context";
import { Flex, Box, Text } from "@radix-ui/themes";
import Logo from "../assets/logos/logo-text-only.png";

const Footer = () => {
  const { isRunning } = useGameState();
  if (isRunning) return;

  return (
    <Box p={"4"} className="bg-white shadow-xl">
      <footer>
        <Flex
          direction={{ initial: "column", sm: "row" }}
          align={{ initial: "start", sm: "center" }}
          gap={"4"}
        >
          <img src={Logo} alt="wheres wally logo" className="max-h-10" />
          <Text as="p" size={"2"} color="gray">
            A personal, non-commercial project built for learning. Not
            affiliated with or endorsed by the original copyright holders.
          </Text>
        </Flex>
      </footer>
    </Box>
  );
};

export { Footer };
