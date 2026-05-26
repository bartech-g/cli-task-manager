# CLI Task Manager

A simple command-line task manager built with Node.js.

## Features

- Add, complete, delete, and list tasks
- File persistence (tasks saved to `database.json`)
- Interactive menu with arrow-key navigation
- Colored table output with `cli-table3` and `chalk`

## Installation

```bash
npm install
```

## Usage

### Command Line Arguments

```bash
node app.js add "Task title"    # Add a new task
node app.js list                # List all tasks
node app.js complete <id>       # Mark task as completed (use first 8 chars of ID)
node app.js delete <id>         # Delete a task
node app.js menu                # Interactive menu mode
```

### Interactive Menu

Run `node app.js menu` for an interactive experience with arrow keys.

### Example

```bash
$ node app.js add "Learn TypeScript"
Task added: "Learn TypeScript"

$ node app.js list

┌──────────┬──────────────────┬───────────┬────────────┐
│ ID       │ Title            │  Status   │ Created    │
├──────────┼──────────────────┼───────────┼────────────┤
│ a1b2c3d4 │ Learn TypeScript │  pending  │ 2026-05-26 │
└──────────┴──────────────────┴───────────┴────────────┘

$ node app.js complete a1b2c3d4
Task completed: "Learn TypeScript"
```