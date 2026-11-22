import { createServerFn } from "@tanstack/react-start";
import { queryOptions } from "@tanstack/react-query";
import fallbackCalls from "@/data/calls.json";
import type { CallRow } from "./deadlines";
import { getCallsSyncMeta, getLiveCallData } from "./aws-sync";

export const listCalls = createServerFn({ method: "GET" }).handler(async (): Promise<CallRow[]> => {
  // Live parse of AbroadWithShariar's university list; checked-in JSON is the fallback.
  const live = await getLiveCallData(false);
  return live.calls.length > 0 ? live.calls : (fallbackCalls as CallRow[]);
});

const FIVE_MINUTES = 1000 * 60 * 5;

export const callsQuery = queryOptions({
  queryKey: ["calls"],
  queryFn: async () => {
    try {
      const res = await listCalls();
      return res && res.length > 0 ? res : (fallbackCalls as CallRow[]);
    } catch (err) {
      console.warn("callsQuery: live sync failed, using verified local fallback:", err);
      return fallbackCalls as CallRow[];
    }
  },
  staleTime: FIVE_MINUTES,
  gcTime: 1000 * 60 * 60,
  // Keeps every mounted deadlines/blog/home view current without admin edits.
  refetchInterval: FIVE_MINUTES,
});

export const callsSyncMetaQuery = queryOptions({
  queryKey: ["calls-sync-meta"],
  queryFn: async () => {
    try {
      return await getCallsSyncMeta();
    } catch {
      return null;
    }
  },
  staleTime: FIVE_MINUTES,
  refetchInterval: FIVE_MINUTES,
});
