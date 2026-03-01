"use client";

import { useEffect, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";
import { AnalyticsEntry, AnalyticsSummary } from "@/types/analytics";

interface UseSocketOptions {
  onNewEntry?: (entry: AnalyticsEntry) => void;
  onSummaryUpdate?: (summary: AnalyticsSummary) => void;
}

export function useSocket(options: UseSocketOptions = {}) {
  const [connected, setConnected] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const optionsRef = useRef(options);
  optionsRef.current = options;

  useEffect(() => {
    const socket = io("http://localhost:3001", {
      transports: ["websocket", "polling"],
    });
    socketRef.current = socket;

    socket.on("connect", () => setConnected(true));
    socket.on("disconnect", () => setConnected(false));

    socket.on("analytics:new", (entry: AnalyticsEntry) => {
      optionsRef.current.onNewEntry?.(entry);
    });

    socket.on("analytics:summary", (summary: AnalyticsSummary) => {
      optionsRef.current.onSummaryUpdate?.(summary);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  return { connected };
}
