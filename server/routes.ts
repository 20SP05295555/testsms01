import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { webhookSmsSchema } from "@shared/schema";
import { z } from "zod";

const connectedClients = new Set<WebSocket>();

export async function registerRoutes(app: Express): Promise<Server> {
  // SMS webhook endpoint for SignalWire
  app.post("/api/webhook/sms", async (req, res) => {
    try {
      console.log("Received SMS webhook:", req.body);
      
      // Validate webhook data
      const webhookData = webhookSmsSchema.parse(req.body);
      
      // Determine carrier from phone number (simplified)
      const getCarrier = (phoneNumber: string): string => {
        // This is a simplified carrier detection - in reality you'd use a proper service
        const area = phoneNumber.substring(2, 5);
        if (["555", "234"].includes(area)) return "T-Mobile";
        if (["987", "321"].includes(area)) return "AT&T";
        if (["789", "456"].includes(area)) return "Verizon";
        return "Sprint";
      };

      // Create SMS message
      const smsMessage = await storage.createSmsMessage({
        messageSid: webhookData.MessageSid,
        from: webhookData.From,
        to: webhookData.To,
        body: webhookData.Body,
        accountSid: webhookData.AccountSid,
        apiVersion: webhookData.ApiVersion,
        carrier: getCarrier(webhookData.From),
        status: "received",
        rawWebhookData: JSON.stringify(req.body),
      });

      // Broadcast to connected WebSocket clients
      const broadcastData = {
        type: "new_message",
        message: smsMessage,
      };

      connectedClients.forEach(client => {
        if (client.readyState === WebSocket.OPEN) {
          client.send(JSON.stringify(broadcastData));
        }
      });

      // SignalWire expects an empty 200 response
      res.status(200).send();
    } catch (error) {
      console.error("Error processing SMS webhook:", error);
      res.status(400).json({ 
        error: error instanceof z.ZodError ? "Invalid webhook data" : "Internal server error" 
      });
    }
  });

  // Get SMS messages with filtering
  app.get("/api/messages", async (req, res) => {
    try {
      const filters = {
        searchQuery: req.query.search as string,
        phoneFilter: req.query.phone as string,
        startDate: req.query.startDate as string,
        endDate: req.query.endDate as string,
        status: req.query.status as string,
        limit: req.query.limit ? parseInt(req.query.limit as string) : 25,
        offset: req.query.offset ? parseInt(req.query.offset as string) : 0,
      };

      const result = await storage.getSmsMessages(filters);
      res.json(result);
    } catch (error) {
      console.error("Error fetching messages:", error);
      res.status(500).json({ error: "Failed to fetch messages" });
    }
  });

  // Get message by ID
  app.get("/api/messages/:id", async (req, res) => {
    try {
      const message = await storage.getSmsMessageById(req.params.id);
      if (!message) {
        return res.status(404).json({ error: "Message not found" });
      }
      res.json(message);
    } catch (error) {
      console.error("Error fetching message:", error);
      res.status(500).json({ error: "Failed to fetch message" });
    }
  });

  // Get today's stats
  app.get("/api/stats/today", async (req, res) => {
    try {
      const stats = await storage.getTodaysStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ error: "Failed to fetch stats" });
    }
  });

  const httpServer = createServer(app);

  // WebSocket server for real-time updates
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  wss.on('connection', (ws) => {
    console.log('Client connected to WebSocket');
    connectedClients.add(ws);

    ws.on('close', () => {
      console.log('Client disconnected from WebSocket');
      connectedClients.delete(ws);
    });

    ws.on('error', (error) => {
      console.error('WebSocket error:', error);
      connectedClients.delete(ws);
    });
  });

  return httpServer;
}
