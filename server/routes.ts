import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertProfileSchema, insertMessageSchema } from "@shared/schema";
import bcrypt from "bcrypt";
import { z } from "zod";
import "./types"; // Import session types

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const verifyEmailSchema = z.object({
  email: z.string().email(),
  code: z.string().length(6),
});

const swipeSchema = z.object({
  targetUserId: z.string(),
  action: z.enum(['like', 'pass', 'super_like']),
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth routes
  app.post('/api/auth/register', async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(userData.email);
      if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      
      const user = await storage.createUser({
        ...userData,
        password: hashedPassword,
      });

      // TODO: Send verification email (mocked for MVP)
      console.log(`Verification code for ${user.email}: ${user.verificationCode}`);

      res.json({ 
        message: "User registered successfully. Please check your email for verification code.",
        email: user.email 
      });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(400).json({ message: "Registration failed", error: error instanceof Error ? error.message : "Unknown error" });
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    try {
      const { email, password } = loginSchema.parse(req.body);
      
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const validPassword = await bcrypt.compare(password, user.password);
      if (!validPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      if (!user.isVerified) {
        return res.status(401).json({ message: "Please verify your email first" });
      }

      // Store user session (simplified for MVP)
      req.session.userId = user.id;
      
      const { password: _, verificationCode, ...userWithoutSensitive } = user;
      res.json({ user: userWithoutSensitive });
    } catch (error) {
      console.error("Login error:", error);
      res.status(400).json({ message: "Login failed", error: error instanceof Error ? error.message : "Unknown error" });
    }
  });

  app.post('/api/auth/verify-email', async (req, res) => {
    try {
      const { email, code } = verifyEmailSchema.parse(req.body);
      
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      if (user.verificationCode !== code) {
        return res.status(400).json({ message: "Invalid verification code" });
      }

      if (user.verificationExpiry && new Date() > user.verificationExpiry) {
        return res.status(400).json({ message: "Verification code expired" });
      }

      await storage.updateUserVerification(user.id, true, null);
      
      // Auto-login after verification
      req.session.userId = user.id;
      
      const { password: _, verificationCode: __, ...userWithoutSensitive } = user;
      res.json({ 
        message: "Email verified successfully",
        user: { ...userWithoutSensitive, isVerified: true }
      });
    } catch (error) {
      console.error("Verification error:", error);
      res.status(400).json({ message: "Verification failed", error: error instanceof Error ? error.message : "Unknown error" });
    }
  });

  app.post('/api/auth/logout', async (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ message: "Logout failed" });
      }
      res.json({ message: "Logged out successfully" });
    });
  });

  app.get('/api/auth/me', async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const user = await storage.getUser(req.session.userId);
    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    const { password: _, verificationCode, ...userWithoutSensitive } = user;
    res.json(userWithoutSensitive);
  });

  // Discovery routes
  app.get('/api/discovery', async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    try {
      const users = await storage.getUsersForDiscovery(req.session.userId);
      res.json(users.map(user => {
        const { password: _, verificationCode, ...userWithoutSensitive } = user;
        return userWithoutSensitive;
      }));
    } catch (error) {
      console.error("Discovery error:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  app.post('/api/swipe', async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    try {
      const { targetUserId, action } = swipeSchema.parse(req.body);
      
      // Create profile interaction
      await storage.createProfile({
        userId: targetUserId,
        viewerId: req.session.userId,
        action,
      });

      // Check for match if it's a like
      let isMatch = false;
      if (action === 'like' || action === 'super_like') {
        const reciprocalProfile = await storage.getProfile(req.session.userId, targetUserId);
        if (reciprocalProfile && (reciprocalProfile.action === 'like' || reciprocalProfile.action === 'super_like')) {
          // Create match
          await storage.createMatch({
            user1Id: req.session.userId,
            user2Id: targetUserId,
          });
          isMatch = true;
        }
      }

      res.json({ isMatch });
    } catch (error) {
      console.error("Swipe error:", error);
      res.status(400).json({ message: "Swipe failed", error: error instanceof Error ? error.message : "Unknown error" });
    }
  });

  // Matches routes
  app.get('/api/matches', async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    try {
      const matches = await storage.getUserMatches(req.session.userId);
      const safeMatches = matches.map(match => ({
        ...match,
        otherUser: {
          ...match.otherUser,
          password: undefined,
          verificationCode: undefined,
        }
      }));
      res.json(safeMatches);
    } catch (error) {
      console.error("Matches error:", error);
      res.status(500).json({ message: "Failed to fetch matches" });
    }
  });

  // Messages routes
  app.get('/api/matches/:matchId/messages', async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    try {
      const { matchId } = req.params;
      
      // Verify user is part of this match
      const match = await storage.getMatch(req.session.userId, "dummy"); // Will be improved
      // TODO: Add proper match verification
      
      const messages = await storage.getMatchMessages(matchId);
      res.json(messages);
    } catch (error) {
      console.error("Messages error:", error);
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  app.post('/api/matches/:matchId/messages', async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    try {
      const { matchId } = req.params;
      const messageData = insertMessageSchema.parse({
        ...req.body,
        matchId,
        senderId: req.session.userId,
      });

      const message = await storage.createMessage(messageData);
      res.json(message);
    } catch (error) {
      console.error("Send message error:", error);
      res.status(400).json({ message: "Failed to send message", error: error instanceof Error ? error.message : "Unknown error" });
    }
  });

  // Profile routes
  app.put('/api/profile', async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    try {
      const updates = req.body;
      const user = await storage.updateUser(req.session.userId, updates);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const { password: _, verificationCode, ...userWithoutSensitive } = user;
      res.json(userWithoutSensitive);
    } catch (error) {
      console.error("Profile update error:", error);
      res.status(400).json({ message: "Profile update failed", error: error instanceof Error ? error.message : "Unknown error" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
