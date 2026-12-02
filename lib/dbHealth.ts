// Simple MongoDB connection health tracker
let dbHealthy = true;
let lastHealthCheck = 0;
const HEALTH_CHECK_INTERVAL = 30000; // 30 seconds

export function markDbUnhealthy() {
  dbHealthy = false;
  lastHealthCheck = Date.now();
}

export function markDbHealthy() {
  dbHealthy = true;
  lastHealthCheck = Date.now();
}

export function isDbHealthy(): boolean {
  // Reset health status after interval
  if (Date.now() - lastHealthCheck > HEALTH_CHECK_INTERVAL) {
    dbHealthy = true;
  }
  return dbHealthy;
}

export function shouldSkipDb(): boolean {
  return !isDbHealthy();
}