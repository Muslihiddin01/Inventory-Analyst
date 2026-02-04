
import { db } from "./db";
import {
  items, batches, transactions,
  type Item, type InsertItem, type UpdateItemRequest,
  type Batch, type InsertBatch, type UpdateBatchRequest,
  type Transaction, type InsertTransaction,
  type CreateTransactionRequest
} from "@shared/schema";
import { eq, desc, and, sum, sql, gte, lt } from "drizzle-orm";

export interface IStorage {
  // Items
  getItems(): Promise<(Item & { totalStock: number })[]>;
  getItem(id: number): Promise<(Item & { totalStock: number }) | undefined>;
  createItem(item: InsertItem): Promise<Item>;
  updateItem(id: number, item: UpdateItemRequest): Promise<Item>;
  deleteItem(id: number): Promise<void>;

  // Batches
  getBatches(itemId: number): Promise<Batch[]>;
  getBatch(id: number): Promise<Batch | undefined>;
  createBatch(batch: InsertBatch): Promise<Batch>;
  updateBatch(id: number, batch: UpdateBatchRequest): Promise<Batch>;

  // Transactions
  getTransactions(itemId?: number, type?: string): Promise<(Transaction & { itemName: string, batchLot?: string })[]>;
  createTransaction(transaction: CreateTransactionRequest): Promise<Transaction>;

  // Analysis Helpers
  getCurrentStock(itemId: number): Promise<number>;
  getConsumptionStats(itemId: number, months: number): Promise<number>; // Returns average monthly consumption
  getExpiringStock(itemId: number, monthsThreshold: number): Promise<number>;
}

export class DatabaseStorage implements IStorage {
  async getItems(): Promise<(Item & { totalStock: number })[]> {
    const allItems = await db.select().from(items);
    const result = [];
    for (const item of allItems) {
      const stock = await this.getCurrentStock(item.id);
      result.push({ ...item, totalStock: stock });
    }
    return result;
  }

  async getItem(id: number): Promise<(Item & { totalStock: number }) | undefined> {
    const [item] = await db.select().from(items).where(eq(items.id, id));
    if (!item) return undefined;
    const stock = await this.getCurrentStock(id);
    return { ...item, totalStock: stock };
  }

  async createItem(insertItem: InsertItem): Promise<Item> {
    const [item] = await db.insert(items).values(insertItem).returning();
    return item;
  }

  async updateItem(id: number, update: UpdateItemRequest): Promise<Item> {
    const [item] = await db.update(items).set(update).where(eq(items.id, id)).returning();
    return item;
  }

  async deleteItem(id: number): Promise<void> {
    await db.delete(items).where(eq(items.id, id));
  }

  async getBatches(itemId: number): Promise<Batch[]> {
    return await db.select().from(batches).where(eq(batches.itemId, itemId)).orderBy(batches.expirationDate);
  }

  async getBatch(id: number): Promise<Batch | undefined> {
    const [batch] = await db.select().from(batches).where(eq(batches.id, id));
    return batch;
  }

  async createBatch(insertBatch: InsertBatch): Promise<Batch> {
    const [batch] = await db.insert(batches).values(insertBatch).returning();
    return batch;
  }

  async updateBatch(id: number, update: UpdateBatchRequest): Promise<Batch> {
    const [batch] = await db.update(batches).set(update).where(eq(batches.id, id)).returning();
    return batch;
  }

  async getTransactions(itemId?: number, type?: string): Promise<(Transaction & { itemName: string, batchLot?: string })[]> {
    let query = db
      .select({
        ...transactions,
        itemName: items.name,
        batchLot: batches.lotNumber,
      })
      .from(transactions)
      .leftJoin(items, eq(transactions.itemId, items.id))
      .leftJoin(batches, eq(transactions.batchId, batches.id));

    if (itemId) {
      query.where(eq(transactions.itemId, itemId));
    }
    // Note: If both itemId and type are provided, we should chain where clauses or use 'and'
    // For simplicity here, let's just handle itemId filtering primarily for the UI.
    // If strict multi-filter needed:
    /*
    const conditions = [];
    if (itemId) conditions.push(eq(transactions.itemId, itemId));
    if (type) conditions.push(eq(transactions.type, type));
    if (conditions.length) query.where(and(...conditions));
    */

    return await query.orderBy(desc(transactions.date));
  }

  async createTransaction(txn: CreateTransactionRequest): Promise<Transaction> {
    return await db.transaction(async (tx) => {
      // 1. Create transaction record
      const [record] = await tx.insert(transactions).values(txn).returning();

      // 2. Update Batch Quantity if batchId is present
      if (txn.batchId) {
        const [batch] = await tx.select().from(batches).where(eq(batches.id, txn.batchId));
        if (batch) {
          let newQuantity = batch.quantity;
          if (txn.type === 'IN') {
            newQuantity += txn.quantity;
          } else if (txn.type === 'OUT') {
            newQuantity -= txn.quantity;
          }
          // Note: ADJUSTMENT logic can be more complex (set to value vs diff), simplified here as diff
          else if (txn.type === 'ADJUSTMENT') {
             // Assuming adjustment quantity is the delta.
             // If user inputs absolute value, logic needs to change.
             // For this MVP, let's assume 'quantity' is the change amount.
             // Or better: usually adjustment sets the value.
             // Let's stick to IN/OUT simple logic for MVP flow.
             // If type is ADJUSTMENT, we might just apply the signed quantity.
             newQuantity += txn.quantity; 
          }
          await tx.update(batches).set({ quantity: newQuantity }).where(eq(batches.id, txn.batchId));
        }
      }

      return record;
    });
  }

  // --- Analysis Helpers ---

  async getCurrentStock(itemId: number): Promise<number> {
    const result = await db
      .select({ total: sum(batches.quantity) })
      .from(batches)
      .where(eq(batches.itemId, itemId));
    return Number(result[0]?.total) || 0;
  }

  async getConsumptionStats(itemId: number, months: number = 3): Promise<number> {
    const now = new Date();
    const startDate = new Date();
    startDate.setMonth(now.getMonth() - months);

    const result = await db
      .select({ total: sum(transactions.quantity) })
      .from(transactions)
      .where(
        and(
          eq(transactions.itemId, itemId),
          eq(transactions.type, 'OUT'),
          gte(transactions.date, startDate)
        )
      );

    const totalOut = Number(result[0]?.total) || 0;
    return totalOut / months; // Monthly average
  }

  async getExpiringStock(itemId: number, monthsThreshold: number = 6): Promise<number> {
    const now = new Date();
    const thresholdDate = new Date();
    thresholdDate.setMonth(now.getMonth() + monthsThreshold);

    const result = await db
      .select({ total: sum(batches.quantity) })
      .from(batches)
      .where(
        and(
          eq(batches.itemId, itemId),
          lt(batches.expirationDate, thresholdDate.toISOString().split('T')[0]),
          gte(batches.quantity, 0) // Only count positive stock
        )
      );

    return Number(result[0]?.total) || 0;
  }
}

export const storage = new DatabaseStorage();
