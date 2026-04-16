export function log(level: string, message: string): void {
  if (level === "error") {
    console.error(`[${level.toUpperCase()}] ${message}`);
  } else if (level === "warn") {
    console.warn(`[${level.toUpperCase()}] ${message}`);
  } else {
    console.log(`[${level.toUpperCase()}] ${message}`);
  }
}