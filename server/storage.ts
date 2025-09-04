import { type User, type InsertUser, type SmsMessage, type InsertSmsMessage } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // SMS message operations
  createSmsMessage(message: InsertSmsMessage): Promise<SmsMessage>;
  getSmsMessages(filters?: {
    searchQuery?: string;
    phoneFilter?: string;
    startDate?: string;
    endDate?: string;
    status?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ messages: SmsMessage[]; total: number }>;
  getSmsMessageById(id: string): Promise<SmsMessage | undefined>;
  getTodaysStats(): Promise<{
    todayReceived: number;
    uniqueSenders: number;
    successRate: number;
  }>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private smsMessages: Map<string, SmsMessage>;

  constructor() {
    this.users = new Map();
    this.smsMessages = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async createSmsMessage(insertMessage: InsertSmsMessage): Promise<SmsMessage> {
    const id = randomUUID();
    const characterCount = insertMessage.body.length;
    const message: SmsMessage = {
      id,
      messageSid: insertMessage.messageSid,
      from: insertMessage.from,
      to: insertMessage.to,
      body: insertMessage.body,
      accountSid: insertMessage.accountSid || null,
      apiVersion: insertMessage.apiVersion || null,
      carrier: insertMessage.carrier || null,
      status: insertMessage.status || "received",
      receivedAt: new Date(),
      characterCount,
      rawWebhookData: insertMessage.rawWebhookData || null,
    };
    this.smsMessages.set(id, message);
    return message;
  }

  async getSmsMessages(filters: {
    searchQuery?: string;
    phoneFilter?: string;
    startDate?: string;
    endDate?: string;
    status?: string;
    limit?: number;
    offset?: number;
  } = {}): Promise<{ messages: SmsMessage[]; total: number }> {
    let messages = Array.from(this.smsMessages.values());

    // Apply filters
    if (filters.searchQuery) {
      const query = filters.searchQuery.toLowerCase();
      messages = messages.filter(msg => 
        msg.body.toLowerCase().includes(query) ||
        msg.from.toLowerCase().includes(query)
      );
    }

    if (filters.phoneFilter) {
      messages = messages.filter(msg => msg.from === filters.phoneFilter);
    }

    if (filters.startDate) {
      const startDate = new Date(filters.startDate);
      messages = messages.filter(msg => msg.receivedAt >= startDate);
    }

    if (filters.endDate) {
      const endDate = new Date(filters.endDate);
      endDate.setHours(23, 59, 59, 999);
      messages = messages.filter(msg => msg.receivedAt <= endDate);
    }

    if (filters.status) {
      messages = messages.filter(msg => msg.status === filters.status);
    }

    // Sort by received date (newest first)
    messages.sort((a, b) => b.receivedAt.getTime() - a.receivedAt.getTime());

    const total = messages.length;
    const offset = filters.offset || 0;
    const limit = filters.limit || 25;
    
    messages = messages.slice(offset, offset + limit);

    return { messages, total };
  }

  async getSmsMessageById(id: string): Promise<SmsMessage | undefined> {
    return this.smsMessages.get(id);
  }

  async getTodaysStats(): Promise<{
    todayReceived: number;
    uniqueSenders: number;
    successRate: number;
  }> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todayMessages = Array.from(this.smsMessages.values()).filter(
      msg => msg.receivedAt >= today && msg.receivedAt < tomorrow
    );

    const todayReceived = todayMessages.length;
    const uniqueSenders = new Set(todayMessages.map(msg => msg.from)).size;
    const successfulMessages = todayMessages.filter(msg => 
      msg.status === "received" || msg.status === "processed"
    ).length;
    const successRate = todayReceived > 0 ? (successfulMessages / todayReceived) * 100 : 100;

    return {
      todayReceived,
      uniqueSenders,
      successRate: Math.round(successRate * 10) / 10,
    };
  }
}

export const storage = new MemStorage();
