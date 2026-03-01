"use client";

import { useState } from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  Container,
  Box,
  Button,
  Chip,
  Alert,
  Divider,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import SportsEsportsIcon from "@mui/icons-material/SportsEsports";

import SummaryCards from "@/components/SummaryCards";
import FilterBar from "@/components/FilterBar";
import AnalyticsTable from "@/components/AnalyticsTable";
import AnalyticsChart from "@/components/AnalyticsChart";
import AddEntryForm from "@/components/AddEntryForm";

import { useAnalytics } from "@/hooks/useAnalytics";
import { useSocket } from "@/hooks/useSocket";
import { FilterParams } from "@/types/analytics";

export default function DashboardPage() {
  const [filters, setFilters] = useState<FilterParams>({});
  const [addOpen, setAddOpen] = useState(false);

  const { entries, summary, loading, error, prependEntry, updateSummary } =
    useAnalytics(filters);

  const { connected } = useSocket({
    onNewEntry: prependEntry,
    onSummaryUpdate: updateSummary,
  });

  return (
    <>
      {/* Header */}
      <AppBar
        position="sticky"
        elevation={0}
        sx={{ bgcolor: "primary.main", borderRadius: 0 }}
      >
        <Toolbar>
          <SportsEsportsIcon sx={{ mr: 1 }} />
          <Typography variant="h6" fontWeight={700} sx={{ flexGrow: 1 }}>
            Game Analytics Dashboard
          </Typography>

          <Chip
            label={connected ? "Live" : "Disconnected"}
            size="small"
            sx={{
              mr: 2,
              bgcolor: connected ? "#22c55e" : "#ef4444",
              color: "white",
              fontWeight: 600,
              "& .MuiChip-label": { px: 1.5 },
            }}
          />

          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setAddOpen(true)}
            sx={{
              bgcolor: "white",
              color: "primary.main",
              "&:hover": { bgcolor: "#f0f0ff" },
            }}
          >
            Add Entry
          </Button>
        </Toolbar>
      </AppBar>

      {/* Main content */}
      <Container maxWidth="xl" sx={{ py: 4 }}>
        {error && (
          <Alert severity="error" className="mb-4" onClose={() => {}}>
            {error}
          </Alert>
        )}

        {/* Summary Cards */}
        <SummaryCards summary={summary} loading={loading} />

        {/* Filter row */}
        <Box>
          <FilterBar filters={filters} onChange={setFilters} />
          <Typography variant="body2" color="text.secondary" className="px-1">
            Showing {entries.length} event{entries.length !== 1 ? "s" : ""}
            {connected && (
              <span className="ml-2 text-green-600">
                · Updates in real-time
              </span>
            )}
          </Typography>
        </Box>

        <Box
          className="grid gap-4 mb-4"
          sx={{
            gridTemplateColumns: { xs: "1fr", md: "1fr 2fr" },
            display: "grid",
          }}
        >
          {/* Chart */}
          <AnalyticsChart summary={summary} loading={loading} />

          {/* Table */}
          <AnalyticsTable entries={entries} loading={loading} />
        </Box>

        <Divider sx={{ mb: 2 }} />
      </Container>

      {/* Add Entry Dialog */}
      <AddEntryForm
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onSuccess={() => {}}
      />
    </>
  );
}
