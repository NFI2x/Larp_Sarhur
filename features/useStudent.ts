"use client";

import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

export function useCurrentUser() {
  return useQuery(api.users.currentUser);
}

export function useDiscoverTutors(args: {
  subject?: string;
  maxPrice?: number;
  mode?: "online" | "onsite" | "both";
}) {
  return useQuery(api.tutors.listDiscover, args);
}

export function useSwipe() {
  return useMutation(api.swipes.swipe);
}
