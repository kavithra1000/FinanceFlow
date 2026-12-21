import nextEnv from "@next/env";

const { loadEnvConfig } = nextEnv;
const building = process.argv.includes("--build");
const ci = process.env.CI === "true";
loadEnvConfig(process.cwd(), !building);

const required = ["NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY", "CLERK_SECRET_KEY", "DATABASE_URL"];
if (!ci && !building) required.push("GEMINI_API_KEY");

const legacyEnabled = process.env.ENABLE_LEMON_SQUEEZY;
const legacyNames = [
  "LEMON_SQUEEZY_API_KEY",
  "LEMON_SQUEEZY_MONTHLY_VARIANT_ID",
  "LEMON_SQUEEZY_YEARLY_VARIANT_ID",
  "LEMONSQUEEZY_WEBHOOK_SECRET",
];
if (legacyEnabled === "true") required.push(...legacyNames);

const errors = [];
for (const name of required) {
  if (!process.env[name]?.trim()) errors.push("Missing " + name);
}
for (const name of [
  "CLERK_SECRET_KEY",
  "DATABASE_URL",
  "GEMINI_API_KEY",
  "LEMON_SQUEEZY_API_KEY",
  "LEMONSQUEEZY_WEBHOOK_SECRET",
  "PADDLE_API_KEY",
  "PADDLE_WEBHOOK_SECRET",
]) {
  if (process.env["NEXT_PUBLIC_" + name] !== undefined) {
    errors.push("Remove NEXT_PUBLIC_" + name + " and use the server-only name");
  }
}
if (legacyEnabled !== undefined && !["true", "false"].includes(legacyEnabled)) {
  errors.push("ENABLE_LEMON_SQUEEZY must be true or false");
}
const realConversionEnabled = process.env.ENABLE_REAL_CONVERSION;
if (realConversionEnabled !== undefined && !["true", "false"].includes(realConversionEnabled)) {
  errors.push("ENABLE_REAL_CONVERSION must be true or false");
}
const paddleEnv = process.env.PADDLE_ENV;
if (paddleEnv !== undefined && !["sandbox", "production"].includes(paddleEnv)) {
  errors.push("PADDLE_ENV must be sandbox or production");
}
if (ci && (process.env.GEMINI_API_KEY || legacyEnabled === "true")) {
  errors.push("CI requires mocked Gemini and disabled legacy payments");
}

if (errors.length) {
  for (const error of errors) console.error(error);
  process.exitCode = 1;
} else {
  console.log("Required environment names are configured.");
}
