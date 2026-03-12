import { parseArgs } from "./utils/argParser.js";
import { getCurrentDir } from "./utils/pathResolver.js";
import { up, cd, ls } from "./navigation.js";
import { csvToJson } from "./commands/csvToJson.js";
import { jsonToCsv } from "./commands/jsonToCsv.js";
import { count } from "./commands/count.js";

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
      case "csv-to-json":
        await csvToJson(args.input, args.output);
        break;
      case "json-to-csv":
        await jsonToCsv(args.input, args.output);
        break;
      case "count":
        await count(args.input);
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
