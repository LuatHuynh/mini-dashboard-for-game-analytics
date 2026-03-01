"use client";

import { useMemo } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";
import { Paper, Typography, Box, Skeleton } from "@mui/material";
import { AnalyticsSummary } from "@/types/analytics";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
);

const COLORS = [
  "rgba(99, 102, 241, 0.8)",
  "rgba(16, 185, 129, 0.8)",
  "rgba(245, 158, 11, 0.8)",
  "rgba(59, 130, 246, 0.8)",
  "rgba(239, 68, 68, 0.8)",
];

interface AnalyticsChartProps {
  summary: AnalyticsSummary | null;
  loading?: boolean;
}

export default function AnalyticsChart({
  summary,
  loading,
}: AnalyticsChartProps) {
  const chartData = useMemo(() => {
    if (!summary) return null;
    const labels = Object.keys(summary.byGame);
    const values = Object.values(summary.byGame);
    return {
      labels,
      datasets: [
        {
          label: "Events per Game",
          data: values,
          backgroundColor: labels.map((_, i) => COLORS[i % COLORS.length]),
          borderColor: labels.map((_, i) =>
            COLORS[i % COLORS.length].replace("0.8", "1"),
          ),
          borderWidth: 1,
          borderRadius: 4,
        },
      ],
    };
  }, [summary]);

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      title: { display: false },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: { stepSize: 1 },
      },
    },
  };

  return (
    <Paper sx={{ p: 2, height: "fit-content" }}>
      <Typography variant="subtitle1" fontWeight={600} mb={1}>
        Events by Game
      </Typography>
      {loading || !chartData ? (
        <Skeleton variant="rectangular" height={220} />
      ) : (
        <Box sx={{ height: 220 }}>
          <Bar data={chartData} options={options} />
        </Box>
      )}
    </Paper>
  );
}
