import fs from "node:fs";
import { Transform, pipeline } from "node:stream";
import { promisify } from "node:util";
import { resolvePath } from "../utils/pathResolver.js";

const pipelinePromise = promisify(pipeline);

class CSVToJSONTransform extends Transform {
  constructor() {
    super({ readableObjectMode: true, writableObjectMode: true });
    this.headers = null;
    this.buffer = "";
  }

  _transform(chunk, encoding, callback) {
    this.buffer += chunk.toString();
    const lines = this.buffer.split(/\r?\n/);
    this.buffer = lines.pop();

    for (const line of lines) {
      const trimmedLine = line.trim();
      if (!trimmedLine) continue;

      const values = trimmedLine.split(",");

      if (!this.headers) {
        this.headers = values;
      } else {
        const obj = {};
        this.headers.forEach((header, index) => {
          obj[header] = values[index] || "";
        });
        this.push(obj);
      }
    }
    callback();
  }

  _flush(callback) {
    if (this.buffer.trim()) {
      const values = this.buffer.trim().split(",");
      if (this.headers) {
        const obj = {};
        this.headers.forEach((header, index) => {
          obj[header] = values[index] || "";
        });
        this.push(obj);
      }
    }
    callback();
  }
}

class JSONFormatter extends Transform {
  constructor() {
    super({ writableObjectMode: true });
    this.isFirst = true;
  }

  _transform(obj, encoding, callback) {
    let chunk = "";
    if (this.isFirst) {
      chunk = "[\n  " + JSON.stringify(obj);
      this.isFirst = false;
    } else {
      chunk = ",\n  " + JSON.stringify(obj);
    }
    callback(null, chunk);
  }

  _flush(callback) {
    this.push("\n]\n");
    callback();
  }
}

export const csvToJson = async (inputPath, outputPath) => {
  if (!inputPath || !outputPath) {
    throw new Error("Operation failed");
  }

  const resolvedInput = resolvePath(inputPath);
  const resolvedOutput = resolvePath(outputPath);

  if (!fs.existsSync(resolvedInput)) {
    throw new Error("Operation failed");
  }

  const readStream = fs.createReadStream(resolvedInput);
  const writeStream = fs.createWriteStream(resolvedOutput);

  try {
    await pipelinePromise(
      readStream,
      new CSVToJSONTransform(),
      new JSONFormatter(),
      writeStream,
    );
  } catch (err) {
    throw new Error("Operation failed");
  }
};
