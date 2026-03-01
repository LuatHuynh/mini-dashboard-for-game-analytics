"use client";

import {
  Box,
  Button,
  Typography,
  Autocomplete,
  TextField,
} from "@mui/material";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs, { Dayjs } from "dayjs";
import FilterListIcon from "@mui/icons-material/FilterList";
import { FilterParams, Platform } from "@/types/analytics";

const GAMES = ["Wheels of Luck", "Dragon Blast", "Sky Racer", "Coin Rush"];
const EVENTS = [
  "session_start",
  "level_complete",
  "purchase",
  "ad_watched",
  "session_end",
];
const PLATFORMS: Platform[] = ["ios", "android", "web"];

interface FilterBarProps {
  filters: FilterParams;
  onChange: (filters: FilterParams) => void;
}

export default function FilterBar({ filters, onChange }: FilterBarProps) {
  const reset = () => onChange({});

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Box
        component="form"
        className="flex flex-wrap gap-3 items-end mb-4 p-4 rounded-lg bg-gray-50"
        noValidate
      >
        <Box
          className="flex gap-1 mr-2"
          sx={{ height: 40, alignItems: "center" }}
        >
          <FilterListIcon fontSize="small" color="action" />
          <Typography variant="body2" color="text.secondary" fontWeight={600}>
            Filters
          </Typography>
        </Box>

        <Autocomplete
          size="small"
          sx={{ minWidth: 180 }}
          options={GAMES}
          value={filters.game ?? null}
          onChange={(_, value) =>
            onChange({ ...filters, game: value ?? undefined })
          }
          renderInput={(params) => <TextField {...params} label="Game" />}
        />

        <Autocomplete
          size="small"
          sx={{ minWidth: 180 }}
          options={EVENTS}
          value={filters.event ?? null}
          onChange={(_, value) =>
            onChange({ ...filters, event: value ?? undefined })
          }
          renderInput={(params) => <TextField {...params} label="Event" />}
        />

        <Autocomplete
          size="small"
          sx={{ minWidth: 180 }}
          options={PLATFORMS}
          value={(filters.platform as Platform) ?? null}
          onChange={(_, value) =>
            onChange({ ...filters, platform: value ?? undefined })
          }
          renderInput={(params) => <TextField {...params} label="Platform" />}
        />

        <DateTimePicker
          label="From"
          value={filters.from ? dayjs(filters.from) : null}
          onChange={(date: Dayjs | null) =>
            onChange({
              ...filters,
              from: date ? date.toISOString() : undefined,
            })
          }
          slotProps={{ textField: { size: "small", sx: { minWidth: 200 } } }}
        />

        <DateTimePicker
          label="To"
          value={filters.to ? dayjs(filters.to) : null}
          onChange={(date: Dayjs | null) =>
            onChange({ ...filters, to: date ? date.toISOString() : undefined })
          }
          slotProps={{ textField: { size: "small", sx: { minWidth: 200 } } }}
        />

        <Button
          variant="outlined"
          size="small"
          onClick={reset}
          sx={{ height: 40 }}
        >
          Reset
        </Button>
      </Box>
    </LocalizationProvider>
  );
}
