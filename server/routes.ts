
import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import OpenAI from "openai";
import { setupAuth, registerAuthRoutes } from "./replit_integrations/auth";

// Setup OpenAI
const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Auth Setup
  await setupAuth(app);
  registerAuthRoutes(app);

  // --- Items ---
  app.get(api.items.list.path, async (req, res) => {
    const items = await storage.getItems();
    res.json(items);
  });

  app.get(api.items.get.path, async (req, res) => {
    const item = await storage.getItem(Number(req.params.id));
    if (!item) return res.status(404).json({ message: 'Item not found' });
    res.json(item);
  });

  app.post(api.items.create.path, async (req, res) => {
    try {
      const input = api.items.create.input.parse(req.body);
      const item = await storage.createItem(input);
      res.status(201).json(item);
    } catch (err) {
       if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
       }
       throw err;
    }
  });

  // --- Batches ---
  app.get(api.batches.list.path, async (req, res) => {
    const batches = await storage.getBatches(Number(req.params.itemId));
    res.json(batches);
  });

  app.post(api.batches.create.path, async (req, res) => {
    try {
      const input = api.batches.create.input.parse(req.body);
      // Ensure date string is valid for DB if needed, Zod handles it mostly
      const batch = await storage.createBatch(input);
      res.status(201).json(batch);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
       }
       throw err;
    }
  });

  // --- Transactions ---
  app.get(api.transactions.list.path, async (req, res) => {
     const itemId = req.query.itemId ? Number(req.query.itemId) : undefined;
     const type = req.query.type as string | undefined;
     const txns = await storage.getTransactions(itemId, type);
     res.json(txns);
  });

  app.post(api.transactions.create.path, async (req, res) => {
    try {
      const input = api.transactions.create.input.parse(req.body);
      const txn = await storage.createTransaction(input);
      res.status(201).json(txn);
    } catch (err) {
       if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
       }
       throw err;
    }
  });

  // --- Analysis (The core feature) ---
  app.get(api.analysis.get.path, async (req, res) => {
    const itemId = Number(req.params.itemId);
    const item = await storage.getItem(itemId);

    if (!item) {
      return res.status(404).json({ message: "Item not found" });
    }

    const currentStock = await storage.getCurrentStock(itemId);
    const avgConsumption = await storage.getConsumptionStats(itemId, 3); // 3 months avg
    const expiringSoon = await storage.getExpiringStock(itemId, 6); // < 6 months

    // Basic formula: (Avg * 1.5 SafetyFactor) - (Current - Expiring)
    // If expiring is high, we treat it as 0 effective stock for long term planning
    // Safety stock 15% -> 1.15
    const safetyStock = avgConsumption * 0.15;
    const effectiveStock = Math.max(0, currentStock - expiringSoon);
    const recommendedPurchase = Math.max(0, Math.ceil((avgConsumption + safetyStock) - effectiveStock));

    // AI Analysis Generation
    let aiResponseText = "";
    let riskAssessment = "Low";

    try {
      const prompt = `
        You are an expert medical inventory analyst. Analyze the following data for item: "${item.name}".
        
        Data:
        - Current Stock: ${currentStock} ${item.unit}
        - Average Monthly Consumption (last 3mo): ${avgConsumption.toFixed(1)} ${item.unit}
        - Stock Expiring within 6 months: ${expiringSoon} ${item.unit}
        - Minimum Safety Stock Setting: ${item.minimumStock}
        - Calculated Recommended Order: ${recommendedPurchase} ${item.unit}

        Your Task:
        Provide a concise analysis in Russian (as requested by user).
        Structure the answer exactly as follows:
        1. 🔹 Краткий вывод (1-2 sentences)
        2. 🔹 Рекомендуемый объём закупки (Confirm or adjust the calculated ${recommendedPurchase} based on logic)
        3. 🔹 Обоснование расчёта (Explain why, mentioning expiration and consumption)
        4. 🔹 Оценка рисков (Assess risk of shortage vs overstocking)
        5. 🔹 Предложения по действиям (Actionable advice)

        Keep it professional, analytical, and helpful.
      `;

      const response = await openai.chat.completions.create({
        model: "gpt-5.1",
        messages: [{ role: "user", content: prompt }],
        max_completion_tokens: 500,
      });

      aiResponseText = response.choices[0]?.message?.content || "Analysis unavailable.";
      
      // Simple keyword check for risk in AI response or data
      if (currentStock < item.minimumStock) riskAssessment = "Critical Shortage";
      else if (currentStock < avgConsumption) riskAssessment = "High Risk";
      else if (expiringSoon > currentStock * 0.5) riskAssessment = "Expiry Risk";
      else riskAssessment = "Stable";

    } catch (error) {
      console.error("AI Generation failed:", error);
      aiResponseText = "AI Analysis temporarily unavailable. Please rely on calculated metrics.";
    }

    res.json({
      item,
      currentStock,
      averageConsumption: avgConsumption,
      expiringSoon,
      recommendedPurchase,
      aiAnalysis: aiResponseText,
      riskAssessment
    });
  });

  // Seed Data Function
  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const items = await storage.getItems();
  if (items.length === 0) {
    console.log("Seeding database...");
    
    const item1 = await storage.createItem({
      name: "Surgical Masks",
      sku: "MASK-001",
      unit: "box",
      minimumStock: 50,
      description: "Standard 3-ply surgical masks"
    });

    const item2 = await storage.createItem({
      name: "Nitrile Gloves (M)",
      sku: "GLOVE-M-002",
      unit: "box",
      minimumStock: 20,
      description: "Powder-free nitrile examination gloves"
    });

    // Add some batches
    const batch1 = await storage.createBatch({
      itemId: item1.id,
      lotNumber: "LOT-2023-A",
      quantity: 100,
      expirationDate: "2025-12-31" // Good
    });

    const batch2 = await storage.createBatch({
      itemId: item1.id,
      lotNumber: "LOT-2021-OLD",
      quantity: 30,
      expirationDate: "2024-03-01" // Expiring soon (assuming current date is roughly now)
    });

    // Add some transaction history (consumption)
    // Simulate consumption over last few months
    await storage.createTransaction({
       itemId: item1.id,
       batchId: batch1.id,
       type: "OUT",
       quantity: 10,
       reason: "usage",
       date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5) // 5 days ago
    });
    
    await storage.createTransaction({
       itemId: item1.id,
       batchId: batch1.id,
       type: "OUT",
       quantity: 15,
       reason: "usage",
       date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 35) // 1 month ago
    });

    console.log("Database seeded!");
  }
}
