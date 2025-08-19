import { 
  users, 
  profiles, 
  matches, 
  messages,
  type User, 
  type InsertUser,
  type UpdateUser,
  type Profile,
  type InsertProfile,
  type Match,
  type InsertMatch,
  type Message,
  type InsertMessage
} from "@shared/schema";
import { db } from "./db";
import { eq, and, or, desc, ne } from "drizzle-orm";
import { randomUUID } from "crypto";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: UpdateUser): Promise<User | undefined>;
  updateUserVerification(id: string, isVerified: boolean, code?: string | null): Promise<void>;
  
  // Profile operations
  createProfile(profile: InsertProfile): Promise<Profile>;
  getProfile(userId: string, viewerId: string): Promise<Profile | undefined>;
  getUsersForDiscovery(userId: string, limit?: number): Promise<User[]>;
  
  // Match operations
  createMatch(match: InsertMatch): Promise<Match>;
  getUserMatches(userId: string): Promise<Array<Match & { otherUser: User; lastMessage?: Message }>>;
  getMatch(user1Id: string, user2Id: string): Promise<Match | undefined>;
  
  // Message operations
  createMessage(message: InsertMessage): Promise<Message>;
  getMatchMessages(matchId: string): Promise<Message[]>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
    const verificationExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    
    // Ensure arrays are properly formatted
    const userData = {
      ...insertUser,
      verificationCode,
      verificationExpiry,
      profileImages: insertUser.profileImages || [],
      interests: insertUser.interests || [],
    };
    
    const [user] = await db
      .insert(users)
      .values(userData)
      .returning();
    return user;
  }

  async updateUser(id: string, updates: UpdateUser): Promise<User | undefined> {
    const updateData = {
      ...updates,
      updatedAt: new Date(),
    };
    
    const [user] = await db
      .update(users)
      .set(updateData)
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async updateUserVerification(id: string, isVerified: boolean, code?: string | null): Promise<void> {
    await db
      .update(users)
      .set({ 
        isVerified, 
        verificationCode: code,
        verificationExpiry: null,
        updatedAt: new Date()
      })
      .where(eq(users.id, id));
  }

  async createProfile(profile: InsertProfile): Promise<Profile> {
    const [newProfile] = await db
      .insert(profiles)
      .values(profile)
      .returning();
    return newProfile;
  }

  async getProfile(userId: string, viewerId: string): Promise<Profile | undefined> {
    const [profile] = await db
      .select()
      .from(profiles)
      .where(and(
        eq(profiles.userId, userId),
        eq(profiles.viewerId, viewerId)
      ));
    return profile;
  }

  async getUsersForDiscovery(userId: string, limit = 10): Promise<User[]> {
    // Get users that current user hasn't swiped on yet
    const viewedUserIds = await db
      .select({ userId: profiles.userId })
      .from(profiles)
      .where(eq(profiles.viewerId, userId));

    const viewedIds = viewedUserIds.map(p => p.userId);
    
    const discoveryUsers = await db
      .select()
      .from(users)
      .where(and(
        ne(users.id, userId),
        eq(users.isVerified, true),
        viewedIds.length > 0 ? 
          ne(users.id, viewedIds[0]) : 
          eq(users.isVerified, true)
      ))
      .limit(limit);

    return discoveryUsers;
  }

  async createMatch(match: InsertMatch): Promise<Match> {
    const [newMatch] = await db
      .insert(matches)
      .values(match)
      .returning();
    return newMatch;
  }

  async getUserMatches(userId: string): Promise<Array<Match & { otherUser: User; lastMessage?: Message }>> {
    const userMatches = await db
      .select({
        match: matches,
        otherUser: users,
      })
      .from(matches)
      .leftJoin(users, or(
        and(eq(matches.user1Id, userId), eq(users.id, matches.user2Id)),
        and(eq(matches.user2Id, userId), eq(users.id, matches.user1Id))
      ))
      .where(or(
        eq(matches.user1Id, userId),
        eq(matches.user2Id, userId)
      ))
      .orderBy(desc(matches.createdAt));

    // Get last message for each match
    const matchesWithMessages = await Promise.all(
      userMatches.map(async ({ match, otherUser }) => {
        const [lastMessage] = await db
          .select()
          .from(messages)
          .where(eq(messages.matchId, match.id))
          .orderBy(desc(messages.createdAt))
          .limit(1);

        return {
          ...match,
          otherUser: otherUser!,
          lastMessage,
        };
      })
    );

    return matchesWithMessages;
  }

  async getMatch(user1Id: string, user2Id: string): Promise<Match | undefined> {
    const [match] = await db
      .select()
      .from(matches)
      .where(or(
        and(eq(matches.user1Id, user1Id), eq(matches.user2Id, user2Id)),
        and(eq(matches.user1Id, user2Id), eq(matches.user2Id, user1Id))
      ));
    return match;
  }

  async createMessage(message: InsertMessage): Promise<Message> {
    const [newMessage] = await db
      .insert(messages)
      .values(message)
      .returning();
    return newMessage;
  }

  async getMatchMessages(matchId: string): Promise<Message[]> {
    return await db
      .select()
      .from(messages)
      .where(eq(messages.matchId, matchId))
      .orderBy(messages.createdAt);
  }
}

export const storage = new DatabaseStorage();
