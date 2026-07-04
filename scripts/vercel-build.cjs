const { execSync } = require("child_process");

console.log("----------------------------------------");
console.log("Vercel Build Wrapper Script");
console.log("VERCEL_ENV:", process.env.VERCEL_ENV || "not defined (local)");
console.log("NODE_ENV:", process.env.NODE_ENV);
console.log("----------------------------------------");

const runCommand = (command) => {
  console.log(`Executing: ${command}`);
  try {
    execSync(command, { stdio: "inherit" });
  } catch (error) {
    console.error(`Command failed: ${command}`);
    console.error(error.message);
    process.exit(1);
  }
};

// Check if we are running in Vercel's production environment
const isProduction = process.env.VERCEL_ENV === "production";

if (isProduction) {
  console.log("Production deployment detected. Running database migrations...");
  runCommand("npx prisma migrate deploy");
} else {
  console.log("Non-production deployment. Skipping database migrations.");
}

console.log("Running Next.js build...");
runCommand("next build");

console.log("Vercel build wrapper execution completed successfully.");
console.log("----------------------------------------");
