"use client";

import { useRef } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Skeleton,
  Typography,
  Box,
} from "@mui/material";
import { useVirtualizer } from "@tanstack/react-virtual";
import { AnalyticsEntry } from "@/types/analytics";

const ROW_HEIGHT = 37; // MUI size="small" row height in px
const COL_WIDTHS = ["25%", "20%", "15%", "15%", "25%"];
const HEADERS = ["Game", "Event", "Platform", "Value", "Timestamp"];

// Applied to every cell to guarantee uniform row height
const CELL_SX = { height: ROW_HEIGHT, boxSizing: "border-box" as const };

const PLATFORM_COLORS: Record<
  string,
  "default" | "primary" | "secondary" | "success" | "warning"
> = {
  ios: "primary",
  android: "success",
  web: "secondary",
};

const EVENT_COLORS: Record<
  string,
  "default" | "primary" | "secondary" | "success" | "warning" | "error"
> = {
  session_start: "default",
  session_end: "default",
  level_complete: "success",
  purchase: "warning",
  ad_watched: "secondary",
};

interface AnalyticsTableProps {
  entries: AnalyticsEntry[];
  loading?: boolean;
}

function LoadingSkeleton() {
  return (
    <>
      {Array.from({ length: 6 }).map((_, i) => (
        <TableRow key={i} sx={{ display: "flex", width: "100%" }}>
          {COL_WIDTHS.map((w, j) => (
            <TableCell key={j} sx={{ ...CELL_SX, width: w, flexShrink: 0 }}>
              <Skeleton />
            </TableCell>
          ))}
        </TableRow>
      ))}
    </>
  );
}

export default function AnalyticsTable({
  entries,
  loading,
}: AnalyticsTableProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const rowVirtualizer = useVirtualizer({
    count: entries.length,
    getScrollElement: () => containerRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 10,
  });

  const virtualItems = rowVirtualizer.getVirtualItems();
  const totalSize = rowVirtualizer.getTotalSize();

  return (
    <Paper sx={{ overflow: "hidden" }}>
      {/* Pinned header — outside the scroll container so it never moves */}
      <Table size="small" sx={{ tableLayout: "fixed", minWidth: 600 }}>
        <TableHead>
          <TableRow sx={{ display: "flex", width: "100%" }}>
            {HEADERS.map((col, i) => (
              <TableCell
                key={col}
                align={col === "Value" ? "right" : "left"}
                sx={{
                  ...CELL_SX,
                  width: COL_WIDTHS[i],
                  flexShrink: 0,
                  bgcolor: "primary.main",
                  color: "primary.contrastText",
                  fontWeight: 700,
                }}
              >
                {col}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
      </Table>

      {/* Scrollable body */}
      <Box ref={containerRef} sx={{ maxHeight: 440, overflow: "auto" }}>
        <Table size="small" sx={{ tableLayout: "fixed", minWidth: 600 }}>
          <TableBody
            sx={{
              display: "block",
              position: "relative",
              height:
                loading || entries.length === 0 ? "auto" : `${totalSize}px`,
            }}
          >
            {loading ? (
              <LoadingSkeleton />
            ) : entries.length === 0 ? (
              <TableRow sx={{ display: "flex", width: "100%" }}>
                <TableCell colSpan={5} sx={{ width: "100%" }}>
                  <Box className="flex justify-center py-6">
                    <Typography color="text.secondary">
                      No entries found
                    </Typography>
                  </Box>
                </TableCell>
              </TableRow>
            ) : (
              virtualItems.map((virtualRow) => {
                const entry = entries[virtualRow.index];
                return (
                  <TableRow
                    key={entry.id}
                    hover
                    sx={{
                      display: "flex",
                      position: "absolute",
                      top: 0,
                      left: 0,
                      width: "100%",
                      height: `${ROW_HEIGHT}px`,
                      transform: `translateY(${virtualRow.start}px)`,
                      alignItems: "center",
                    }}
                  >
                    <TableCell
                      sx={{ ...CELL_SX, width: COL_WIDTHS[0], flexShrink: 0 }}
                    >
                      {entry.game}
                    </TableCell>
                    <TableCell
                      sx={{ ...CELL_SX, width: COL_WIDTHS[1], flexShrink: 0 }}
                    >
                      <Chip
                        label={entry.event}
                        size="small"
                        color={EVENT_COLORS[entry.event] ?? "default"}
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell
                      sx={{ ...CELL_SX, width: COL_WIDTHS[2], flexShrink: 0 }}
                    >
                      <Chip
                        label={entry.platform}
                        size="small"
                        color={PLATFORM_COLORS[entry.platform] ?? "default"}
                      />
                    </TableCell>
                    <TableCell
                      align="right"
                      sx={{ ...CELL_SX, width: COL_WIDTHS[3], flexShrink: 0 }}
                    >
                      {entry.value.toFixed(2)}
                    </TableCell>
                    <TableCell
                      sx={{ ...CELL_SX, width: COL_WIDTHS[4], flexShrink: 0 }}
                    >
                      {new Date(entry.timestamp).toLocaleString()}
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </Box>
    </Paper>
  );
}
