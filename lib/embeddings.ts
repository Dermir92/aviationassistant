import OpenAI from "openai";

import { hasOpenAI } from "@/lib/env";

declare global {
  // eslint-disable-next-line no-var
  var __aviationAssistantOpenAI: OpenAI | undefined;
}

function getOpenAIClient() {
  if (!hasOpenAI()) {
    return null;
  }

  if (!globalThis.__aviationAssistantOpenAI) {
    globalThis.__aviationAssistantOpenAI = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }

  return globalThis.__aviationAssistantOpenAI;
}

function getEmbeddingModel() {
  return process.env.EMBEDDING_MODEL || "text-embedding-3-small";
}

export async function embedText(text: string) {
  const client = getOpenAIClient();

  if (!client) {
    return null;
  }

  try {
    const response = await client.embeddings.create({
      model: getEmbeddingModel(),
      input: text,
    });

    return response.data[0]?.embedding ?? null;
  } catch {
    return null;
  }
}

export async function embedTexts(texts: string[]) {
  const client = getOpenAIClient();

  if (!client || texts.length === 0) {
    return [];
  }

  try {
    const response = await client.embeddings.create({
      model: getEmbeddingModel(),
      input: texts,
    });

    return response.data.map((item) => item.embedding);
  } catch {
    return [];
  }
}
