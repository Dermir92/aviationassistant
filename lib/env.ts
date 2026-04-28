export function hasProductionBackends() {
  return Boolean(process.env.DATABASE_URL && process.env.BLOB_READ_WRITE_TOKEN);
}

export function hasOpenAI() {
  return Boolean(process.env.OPENAI_API_KEY);
}

export function hasDatabase() {
  return Boolean(process.env.DATABASE_URL);
}

export function hasBlob() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}
