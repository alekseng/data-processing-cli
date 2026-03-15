import { parseArgs } from "./utils/argParser.js";
import { getCurrentDir } from "./utils/pathResolver.js";
import { up, cd, ls } from "./navigation.js";
import { csvToJson } from "./commands/csvToJson.js";
import { jsonToCsv } from "./commands/jsonToCsv.js";
import { count } from "./commands/count.js";
import { calculateHash } from "./commands/hash.js";
import { compareHash } from "./commands/hashCompare.js";
import { encrypt } from "./commands/encrypt.js";
import { decrypt } from "./commands/decrypt.js";
import { logStats } from "./commands/logStats.js";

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
      case "hash": {
        const algorithm =
          typeof args.algorithm === "string" ? args.algorithm : "sha256";
        const save = args.save === true;
        await calculateHash(args.input, algorithm, save);
        break;
      }
      case "hash-compare":
        await compareHash(args.input, args.hash, args.algorithm);
        break;
      case "encrypt":
        await encrypt(args.input, args.output, args.password);
        break;
      case "decrypt":
        await decrypt(args.input, args.output, args.password);
        break;
      case "log-stats":
        await logStats(args.input, args.output);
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
