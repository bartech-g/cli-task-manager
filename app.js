import { v4 as uuidv4 } from "uuid";
import chalk from "chalk";
import input from "@inquirer/input";
import select from "@inquirer/select";
import Table from "cli-table3";
import fs from "fs/promises";
import path from "path";

const DATA_FILE = path.join(process.cwd(), "database.json");

class Task {
  id = uuidv4();
  createdAt = new Date();
  constructor(title, status) {
    this.title = title;
    this.status = status || "pending";
  }
}

class TaskManager {
  constructor() {
    this.tasks = [];
  }

  addTask(title, status) {
    const task = new Task(title, status);
    this.tasks.push(task);
    return task;
  }

  completeTask(id) {
    const task = this.tasks.find((task) => task.id.startsWith(id) || task.id === id);
    if (task) task.status = "completed";
    return task;
  }

  deleteTask(id) {
    const task = this.tasks.find((task) => task.id.startsWith(id) || task.id === id);
    this.tasks = this.tasks.filter((task) => !task.id.startsWith(id) && task.id !== id);
    return task;
  }

  listTasks() {
    const table = new Table({
      head: [chalk.cyan("ID"), chalk.cyan("Title"), chalk.cyan("Status"), chalk.cyan("Created")],
      colAligns: ["left", "left", "center", "left"],
    });

    if (this.tasks.length === 0) {
      console.log(chalk.yellow("\nNo tasks found. Add one with: node app.js add \"Task title\"\n"));
      return;
    }

    this.tasks.forEach((task) => {
      const statusColor = task.status === "completed" ? chalk.green : chalk.red;
      table.push([
        task.id.slice(0, 8),
        task.title,
        statusColor(task.status),
        task.createdAt.toISOString().split("T")[0],
      ]);
    });

    console.log("\n" + table.toString() + "\n");
  }

  async saveToFile() {
    const data = JSON.stringify(this.tasks, null, 2);
    await fs.writeFile(DATA_FILE, data, "utf-8");
  }

  async loadFromFile() {
    try {
      const data = await fs.readFile(DATA_FILE, "utf-8");
      this.tasks = JSON.parse(data).map((t) => {
        const task = new Task(t.title, t.status);
        task.id = t.id;
        task.createdAt = new Date(t.createdAt);
        return task;
      });
    } catch (err) {
      this.tasks = [];
    }
  }
}

const taskManager = new TaskManager();

async function runInteractiveMenu() {
  while (true) {
    const action = await select({
      message: "Choose an action:",
      choices: [
        { value: "add", name: "Add a new task" },
        { value: "list", name: "List all tasks" },
        { value: "complete", name: "Complete a task" },
        { value: "delete", name: "Delete a task" },
        { value: "exit", name: "Exit" },
      ],
    });

    if (action === "exit") {
      console.log(chalk.blue("\nGoodbye!\n"));
      break;
    }

    if (action === "add") {
      const title = await input({ message: "Task title:" });
      if (title) {
        taskManager.addTask(title);
        await taskManager.saveToFile();
        console.log(chalk.green(`\nTask added: "${title}"\n`));
      }
    } else if (action === "list") {
      taskManager.listTasks();
    } else if (action === "complete") {
      if (taskManager.tasks.length === 0) {
        console.log(chalk.yellow("\nNo tasks to complete.\n"));
        continue;
      }
      const id = await select({
        message: "Select task to complete:",
        choices: taskManager.tasks
          .filter((t) => t.status !== "completed")
          .map((t) => ({ value: t.id, name: `${t.title} (${t.id.slice(0, 8)})` })),
      });
      const task = taskManager.completeTask(id);
      if (task) {
        await taskManager.saveToFile();
        console.log(chalk.green(`\nTask completed: "${task.title}"\n`));
      }
    } else if (action === "delete") {
      if (taskManager.tasks.length === 0) {
        console.log(chalk.yellow("\nNo tasks to delete.\n"));
        continue;
      }
      const id = await select({
        message: "Select task to delete:",
        choices: taskManager.tasks.map((t) => ({ value: t.id, name: `${t.title} (${t.id.slice(0, 8)})` })),
      });
      const task = taskManager.deleteTask(id);
      if (task) {
        await taskManager.saveToFile();
        console.log(chalk.green(`\nTask deleted: "${task.title}"\n`));
      }
    }
  }
}

async function main() {
  const args = process.argv.slice(2);
  const command = args[0];

  await taskManager.loadFromFile();

  if (command === "add") {
    const title = args[1] || (await input({ message: "Task title:" }));
    if (!title) {
      console.log(chalk.red("Error: Task title is required"));
      process.exit(1);
    }
    taskManager.addTask(title);
    await taskManager.saveToFile();
    console.log(chalk.green(`\nTask added: "${title}"\n`));
  } else if (command === "list") {
    taskManager.listTasks();
  } else if (command === "complete") {
    const id = args[1];
    if (!id) {
      console.log(chalk.red("Error: Task ID is required"));
      process.exit(1);
    }
    const task = taskManager.completeTask(id);
    if (task) {
      await taskManager.saveToFile();
      console.log(chalk.green(`\nTask completed: "${task.title}"\n`));
    } else {
      console.log(chalk.red(`\nTask not found with ID: ${id}\n`));
    }
  } else if (command === "delete") {
    const id = args[1];
    if (!id) {
      console.log(chalk.red("Error: Task ID is required"));
      process.exit(1);
    }
    const task = taskManager.deleteTask(id);
    if (task) {
      await taskManager.saveToFile();
      console.log(chalk.green(`\nTask deleted: "${task.title}"\n`));
    } else {
      console.log(chalk.red(`\nTask not found with ID: ${id}\n`));
    }
  } else if (command === "menu") {
    await runInteractiveMenu();
  } else {
    const table = new Table({
      head: [chalk.cyan("Command"), chalk.cyan("Description")],
    });
    table.push(
      ["add [title]", "Add a new task"],
      ["list", "List all tasks"],
      ["complete <id>", "Mark task as completed"],
      ["delete <id>", "Delete a task"],
      ["menu", "Interactive menu mode"]
    );
    console.log(chalk.blue("\nTask Manager CLI\n") + table.toString());
  }
}

main();