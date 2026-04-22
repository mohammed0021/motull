const required = ["package.json", "next.config.ts", "prisma/schema.prisma"];

for (const file of required) {
  try {
    require("fs").accessSync(file);
  } catch {
    console.error(`Missing required project file: ${file}`);
    process.exit(1);
  }
}

console.log("Smoke test passed: required project files are present.");
