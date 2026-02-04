
import type { Express } from "express";
import type { Server } from "http";
import { db } from "./db";
import { analysisRequests } from "@shared/schema";
import { api } from "@shared/routes";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.post(api.analysis.create.path, async (req, res) => {
    const { input } = req.body;
    
    const prompt = `
      Analyze the following medical inventory data and provide purchasing recommendations.
      Include explanation and risk assessment. Use the provided data:
      ${input}
    `;

    const response = await openai.chat.completions.create({
      model: "gpt-5.1",
      messages: [{ role: "user", content: prompt }],
    });

    const output = response.choices[0]?.message?.content || "No analysis generated.";
    
    const [record] = await db.insert(analysisRequests).values({
      input,
      output,
    }).returning();

    res.status(201).json(record);
  });

  return httpServer;
}
