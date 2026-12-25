import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { tripDetailValidator } from "./schema";

function createShareId() {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
}

function isOwner(
  trip: { userEmail: string; clerkUserId?: string },
  email?: string,
  clerkUserId?: string,
) {
  if (clerkUserId && trip.clerkUserId && trip.clerkUserId === clerkUserId) {
    return true;
  }
  return Boolean(email && trip.userEmail === email);
}

export const CreateTrip = mutation({
  args: {
    userEmail: v.string(),
    clerkUserId: v.optional(v.string()),
    tripDetail: tripDetailValidator,
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const tripId = await ctx.db.insert("TripTable", {
      userEmail: args.userEmail,
      clerkUserId: args.clerkUserId,
      destination: args.tripDetail.destination,
      duration: args.tripDetail.duration,
      origin: args.tripDetail.origin,
      budget: args.tripDetail.budget,
      groupSize: args.tripDetail.group_size,
      tripDetail: args.tripDetail,
      shareId: createShareId(),
      isPublic: false,
      createdAt: now,
      updatedAt: now,
    });

    return tripId;
  },
});

export const GetUserTrips = query({
  args: {
    userEmail: v.string(),
    clerkUserId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const byEmail = await ctx.db
      .query("TripTable")
      .withIndex("by_user_email", (q) => q.eq("userEmail", args.userEmail))
      .collect();

    if (!args.clerkUserId) {
      return byEmail.sort((a, b) => b.createdAt - a.createdAt);
    }

    const byClerk = await ctx.db
      .query("TripTable")
      .withIndex("by_clerk_id", (q) => q.eq("clerkUserId", args.clerkUserId))
      .collect();

    const merged = new Map<string, (typeof byEmail)[number]>();
    [...byEmail, ...byClerk].forEach((trip) => {
      merged.set(trip._id, trip);
    });

    return Array.from(merged.values()).sort((a, b) => b.createdAt - a.createdAt);
  },
});

export const GetTripById = query({
  args: {
    tripId: v.id("TripTable"),
    userEmail: v.optional(v.string()),
    clerkUserId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const trip = await ctx.db.get(args.tripId);
    if (!trip) return null;
    if (!isOwner(trip, args.userEmail, args.clerkUserId)) {
      return null;
    }
    return trip;
  },
});

export const GetTripByShareId = query({
  args: {
    shareId: v.string(),
  },
  handler: async (ctx, args) => {
    const trip = await ctx.db
      .query("TripTable")
      .withIndex("by_share_id", (q) => q.eq("shareId", args.shareId))
      .unique();

    if (!trip || !trip.isPublic) return null;
    return trip;
  },
});

export const UpdateTrip = mutation({
  args: {
    tripId: v.id("TripTable"),
    userEmail: v.string(),
    clerkUserId: v.optional(v.string()),
    tripDetail: tripDetailValidator,
  },
  handler: async (ctx, args) => {
    const trip = await ctx.db.get(args.tripId);
    if (!trip || !isOwner(trip, args.userEmail, args.clerkUserId)) {
      throw new Error("Trip not found");
    }

    await ctx.db.patch(args.tripId, {
      destination: args.tripDetail.destination,
      duration: args.tripDetail.duration,
      origin: args.tripDetail.origin,
      budget: args.tripDetail.budget,
      groupSize: args.tripDetail.group_size,
      tripDetail: args.tripDetail,
      updatedAt: Date.now(),
    });

    return args.tripId;
  },
});

export const DeleteTrip = mutation({
  args: {
    tripId: v.id("TripTable"),
    userEmail: v.string(),
    clerkUserId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const trip = await ctx.db.get(args.tripId);
    if (!trip || !isOwner(trip, args.userEmail, args.clerkUserId)) {
      throw new Error("Trip not found");
    }

    await ctx.db.delete(args.tripId);
    return true;
  },
});

export const SetTripPublic = mutation({
  args: {
    tripId: v.id("TripTable"),
    userEmail: v.string(),
    clerkUserId: v.optional(v.string()),
    isPublic: v.boolean(),
  },
  handler: async (ctx, args) => {
    const trip = await ctx.db.get(args.tripId);
    if (!trip || !isOwner(trip, args.userEmail, args.clerkUserId)) {
      throw new Error("Trip not found");
    }

    await ctx.db.patch(args.tripId, {
      isPublic: args.isPublic,
      updatedAt: Date.now(),
    });

    return trip.shareId;
  },
});
