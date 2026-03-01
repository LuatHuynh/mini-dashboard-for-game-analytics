"use client";

import { Card, CardContent, Typography, Box, Skeleton } from "@mui/material";
import LeaderboardIcon from "@mui/icons-material/Leaderboard";
import ShowChartIcon from "@mui/icons-material/ShowChart";
import SportsEsportsIcon from "@mui/icons-material/SportsEsports";
import PhoneIphoneIcon from "@mui/icons-material/PhoneIphone";
import { AnalyticsSummary } from "@/types/analytics";

interface SummaryCardsProps {
  summary: AnalyticsSummary | null;
  loading?: boolean;
}

function StatCard({
  title,
  value,
  icon,
  color,
  loading,
}: {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
  loading?: boolean;
}) {
  return (
    <Card sx={{ flex: 1, minWidth: 160 }}>
      <CardContent>
        <Box className="flex items-center justify-between mb-2">
          <Typography variant="body2" color="text.secondary">
            {title}
          </Typography>
          <Box
            sx={{
              bgcolor: color,
              borderRadius: "50%",
              p: 0.8,
              display: "flex",
              color: "white",
            }}
          >
            {icon}
          </Box>
        </Box>
        {loading ? (
          <Skeleton width={80} height={36} />
        ) : (
          <Typography variant="h5" fontWeight="bold">
            {value}
          </Typography>
        )}
      </CardContent>
    </Card>
  );
}

export default function SummaryCards({ summary, loading }: SummaryCardsProps) {
  const topGame = summary
    ? (Object.entries(summary.byGame).sort((a, b) => b[1] - a[1])[0]?.[0] ??
      "—")
    : "—";
  const topPlatform = summary
    ? (Object.entries(summary.byPlatform).sort((a, b) => b[1] - a[1])[0]?.[0] ??
      "—")
    : "—";

  return (
    <Box className="flex flex-wrap gap-4 mb-6">
      <StatCard
        title="Total Events"
        value={summary?.total ?? 0}
        icon={<LeaderboardIcon fontSize="small" />}
        color="#6366f1"
        loading={loading}
      />
      <StatCard
        title="Avg Value"
        value={summary ? summary.avgValue.toFixed(2) : "0.00"}
        icon={<ShowChartIcon fontSize="small" />}
        color="#10b981"
        loading={loading}
      />
      <StatCard
        title="Top Game"
        value={topGame}
        icon={<SportsEsportsIcon fontSize="small" />}
        color="#f59e0b"
        loading={loading}
      />
      <StatCard
        title="Top Platform"
        value={topPlatform}
        icon={<PhoneIphoneIcon fontSize="small" />}
        color="#3b82f6"
        loading={loading}
      />
    </Box>
  );
}
