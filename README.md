# Data Processing CLI

An interactive command-line application for various data processing operations. Built as a persistent Node.js process that accepts commands for navigation, file conversion, text analysis, and cryptography.

## Features

- **Interactive REPL**: A persistent environment with custom current working directory (CWD) state.
- **Navigation**: Move between directories using `up`, `cd`, and `ls`.
- **Data Processing**:
  - `csv-to-json` & `json-to-csv`: Stream-based file conversion.
  - `count`: Count lines, words, and characters in text files.
  - `hash` & `hash-compare`: Calculate and verify file integrity using various algorithms.
  - `encrypt` & `decrypt`: Secure file processing using AES-256-GCM.
  - `log-stats`: Parallelized large log file analysis using Worker Threads.
- **Performance**: Heavy use of Node.js Streams API for memory-efficient processing of large files.
- **No External Dependencies**: Built strictly using Node.js built-in modules.

## Getting Started

### Prerequisites

- Node.js version 24.x.x or higher.

### Installation

1. Clone the repository.
2. No dependencies to install (`npm install` is not required).

### Usage

Start the application:
```powershell
npm run start
```

## Commands

### Navigation
- `up`: Move up one directory level.
- `cd <path>`: Navigate to a specified directory (absolute or relative).
- `ls`: List files and folders in the current directory.

### Processing
- `csv-to-json --input <file.csv> --output <file.json>`
- `json-to-csv --input <file.json> --output <file.csv>`
- `count --input <file.txt>`
- `hash --input <file.txt> [--algorithm <algo>] [--save]`
- `hash-compare --input <file.txt> --hash <hash_file> [--algorithm <algo>]`
- `encrypt --input <file> --output <file.enc> --password <pass>`
- `decrypt --input <file.enc> --output <file> --password <pass>`
- `log-stats --input <logs.txt> --output <stats.json>`

### Utilities
- `generate-logs`: Use the provided script to create test data.
  ```powershell
  node scripts/generate-logs.js --output logs.txt --lines 500000
  ```

## Exit
- Type `.exit` or press `Ctrl+C` to quit.
