import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

const geoCoordinates = v.object({
  latitude: v.number(),
  longitude: v.number(),
});

const hotel = v.object({
  hotel_name: v.string(),
  hotel_address: v.string(),
  price_per_night: v.string(),
  hotel_image_url: v.string(),
  geo_coordinates: geoCoordinates,
  rating: v.number(),
  description: v.string(),
});

const activity = v.object({
  place_name: v.string(),
  place_details: v.string(),
  place_image_url: v.string(),
  geo_coordinates: geoCoordinates,
  place_address: v.string(),
  ticket_pricing: v.string(),
  time_travel_each_location: v.string(),
  best_time_to_visit: v.string(),
});

const dayPlan = v.object({
  day: v.number(),
  day_plan: v.string(),
  best_time_to_visit_day: v.string(),
  activities: v.array(activity),
});

export const tripDetailValidator = v.object({
  destination: v.string(),
  duration: v.string(),
  origin: v.string(),
  budget: v.string(),
  group_size: v.string(),
  interests: v.optional(v.string()),
  hotels: v.array(hotel),
  itinerary: v.array(dayPlan),
});

export default defineSchema({
  UserTable: defineTable({
    name: v.string(),
    imageUrl: v.string(),
    email: v.string(),
    clerkUserId: v.optional(v.string()),
    subscription: v.optional(v.string()),
  })
    .index("by_email", ["email"])
    .index("by_clerk_id", ["clerkUserId"]),

  TripTable: defineTable({
    userEmail: v.string(),
    clerkUserId: v.optional(v.string()),
    destination: v.string(),
    duration: v.string(),
    origin: v.string(),
    budget: v.string(),
    groupSize: v.string(),
    tripDetail: tripDetailValidator,
    shareId: v.string(),
    isPublic: v.boolean(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_user_email", ["userEmail"])
    .index("by_clerk_id", ["clerkUserId"])
    .index("by_share_id", ["shareId"]),
});
