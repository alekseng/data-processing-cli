import path from "node:path";
import os from "node:os";

let currentDir = os.homedir();

export const getCurrentDir = () => currentDir;

export const setCurrentDir = (newDir) => {
  currentDir = newDir;
};

export const resolvePath = (targetPath) => {
  if (path.isAbsolute(targetPath)) {
    return targetPath;
  }
  return path.resolve(currentDir, targetPath);
};
