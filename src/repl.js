import { parseArgs } from "./utils/argParser.js";
import { getCurrentDir } from "./utils/pathResolver.js";
import { up, cd, ls } from "./navigation.js";

export const handleCommand = async (input) => {
  const trimmedInput = input.trim();
  if (!trimmedInput) return;

  const [command, ...argsArray] = trimmedInput.split(/\s+/);
  const args = parseArgs(argsArray);

  try {
    switch (command) {
      case "up":
        up();
        break;
      case "cd":
        await cd(argsArray[0]);
        break;
      case "ls":
        await ls();
        break;
      default:
        console.log("Invalid input");
        return;
    }
    console.log(`You are currently in ${getCurrentDir()}`);
  } catch (error) {
    console.log("Operation failed");
  }
};
