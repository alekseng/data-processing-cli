import readline from "node:readline";
import { getCurrentDir } from "./utils/pathResolver.js";
import { handleCommand } from "./repl.js";

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  prompt: "> ",
});

const goodbye = () => {
  console.log("Thank you for using Data Processing CLI!");
  process.exit(0);
};

const init = () => {
  console.log("Welcome to Data Processing CLI!");
  console.log(`You are currently in ${getCurrentDir()}`);

  rl.prompt();

  rl.on("line", async (line) => {
    const input = line.trim();
    if (input === ".exit") {
      goodbye();
    } else {
      await handleCommand(input);
      rl.prompt();
    }
  });

  rl.on("SIGINT", () => {
    goodbye();
  });
};

init();
