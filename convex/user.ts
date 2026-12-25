import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const CreateNewUser = mutation({
  args: {
    name: v.string(),
    email: v.string(),
    imageUrl: v.string(),
    clerkUserId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("UserTable")
      .withIndex("by_email", (q) => q.eq("email", args.email))
      .unique();

    if (!existing) {
      const userData = {
        name: args.name,
        email: args.email,
        imageUrl: args.imageUrl,
        clerkUserId: args.clerkUserId,
      };
      const id = await ctx.db.insert("UserTable", userData);
      return { _id: id, ...userData };
    }

    if (args.clerkUserId && existing.clerkUserId !== args.clerkUserId) {
      await ctx.db.patch(existing._id, {
        clerkUserId: args.clerkUserId,
        name: args.name,
        imageUrl: args.imageUrl,
      });
      return { ...existing, clerkUserId: args.clerkUserId, name: args.name, imageUrl: args.imageUrl };
    }

    return existing;
  },
});

export const GetUserByEmail = query({
  args: {
    email: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("UserTable")
      .withIndex("by_email", (q) => q.eq("email", args.email))
      .unique();
  },
});
