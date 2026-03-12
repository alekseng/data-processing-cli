import fs from "node:fs";
import { Writable, pipeline } from "node:stream";
import { promisify } from "node:util";
import { resolvePath } from "../utils/pathResolver.js";

const pipelinePromise = promisify(pipeline);

export const count = async (inputPath) => {
  if (!inputPath) {
    throw new Error("Operation failed");
  }

  const resolvedInput = resolvePath(inputPath);

  if (!fs.existsSync(resolvedInput)) {
    throw new Error("Operation failed");
  }

  let lines = 0;
  let words = 0;
  let characters = 0;
  let lastCharWasWhitespace = true;
  let lastCharWasNewline = false;
  let hasContent = false;

  const countStream = new Writable({
    write(chunk, encoding, callback) {
      const content = chunk.toString();
      if (content.length > 0) hasContent = true;
      characters += content.length;

      for (let i = 0; i < content.length; i++) {
        const char = content[i];

        if (char === "\n") {
          lines++;
          lastCharWasNewline = true;
        } else if (char !== "\r") {
          lastCharWasNewline = false;
        }

        const isWhitespace = /\s/.test(char);
        if (lastCharWasWhitespace && !isWhitespace) {
          words++;
        }
        lastCharWasWhitespace = isWhitespace;
      }
      callback();
    },
  });

  try {
    const readStream = fs.createReadStream(resolvedInput, { encoding: "utf8" });
    await pipelinePromise(readStream, countStream);

    let finalLines = lines;
    if (hasContent && !lastCharWasNewline) {
      finalLines++;
    }

    console.log(`Lines: ${finalLines}`);
    console.log(`Words: ${words}`);
    console.log(`Characters: ${characters}`);
  } catch (err) {
    throw new Error("Operation failed");
  }
};
