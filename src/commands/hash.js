import fs from "node:fs";
import crypto from "node:crypto";
import { pipeline } from "node:stream";
import { promisify } from "node:util";
import { resolvePath } from "../utils/pathResolver.js";

const pipelinePromise = promisify(pipeline);

export const calculateHash = async (
  inputPath,
  algorithm = "sha256",
  save = false,
) => {
  if (!inputPath) {
    throw new Error("Operation failed");
  }

  const resolvedInput = resolvePath(inputPath);

  try {
    const stats = await fs.promises.stat(resolvedInput);
    if (!stats.isFile()) {
      throw new Error("Operation failed");
    }
  } catch (err) {
    throw new Error("Operation failed");
  }

  const algo =
    typeof algorithm === "string" ? algorithm.toLowerCase() : "sha256";
  const supportedAlgorithms = crypto.getHashes();
  if (!supportedAlgorithms.includes(algo)) {
    throw new Error("Operation failed");
  }

  try {
    const hash = crypto.createHash(algo);
    const readStream = fs.createReadStream(resolvedInput);

    await pipelinePromise(readStream, hash);

    const hashResult = hash.digest("hex");
    console.log(`${algo}: ${hashResult}`);

    if (save) {
      const outputPath = `${resolvedInput}.${algo}`;
      await fs.promises.writeFile(outputPath, hashResult + "\n");
    }
  } catch (err) {
    throw new Error("Operation failed");
  }
};
