"use client";

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
  Box,
  CircularProgress,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import { useForm, Controller } from "react-hook-form";
import { postAnalytics } from "@/services/api";
import { CreateAnalyticsPayload, Platform } from "@/types/analytics";
import { useState } from "react";

const GAMES = ["Wheels of Luck", "Dragon Blast", "Sky Racer", "Coin Rush"];
const EVENTS = [
  "session_start",
  "level_complete",
  "purchase",
  "ad_watched",
  "session_end",
];
const PLATFORMS: Platform[] = ["ios", "android", "web"];

interface AddEntryFormProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function AddEntryForm({
  open,
  onClose,
  onSuccess,
}: AddEntryFormProps) {
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateAnalyticsPayload>({
    defaultValues: {
      game: "",
      event: "",
      value: 0,
      platform: "web",
    },
  });

  const handleClose = () => {
    reset();
    setServerError(null);
    onClose();
  };

  const onSubmit = async (data: CreateAnalyticsPayload) => {
    setSubmitting(true);
    setServerError(null);
    try {
      await postAnalytics(data);
      reset();
      onSuccess();
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to create entry";
      setServerError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Box className="flex items-center gap-2">
          <AddIcon />
          Add Analytics Entry
        </Box>
      </DialogTitle>

      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent>
          <Box className="flex flex-col gap-4 pt-1">
            {serverError && (
              <FormHelperText error>{serverError}</FormHelperText>
            )}

            <Controller
              name="game"
              control={control}
              rules={{ required: "Game is required" }}
              render={({ field }) => (
                <FormControl fullWidth error={!!errors.game}>
                  <InputLabel>Game</InputLabel>
                  <Select {...field} label="Game">
                    {GAMES.map((g) => (
                      <MenuItem key={g} value={g}>
                        {g}
                      </MenuItem>
                    ))}
                  </Select>
                  {errors.game && (
                    <FormHelperText>{errors.game.message}</FormHelperText>
                  )}
                </FormControl>
              )}
            />

            <Controller
              name="event"
              control={control}
              rules={{ required: "Event is required" }}
              render={({ field }) => (
                <FormControl fullWidth error={!!errors.event}>
                  <InputLabel>Event</InputLabel>
                  <Select {...field} label="Event">
                    {EVENTS.map((ev) => (
                      <MenuItem key={ev} value={ev}>
                        {ev}
                      </MenuItem>
                    ))}
                  </Select>
                  {errors.event && (
                    <FormHelperText>{errors.event.message}</FormHelperText>
                  )}
                </FormControl>
              )}
            />

            <Controller
              name="value"
              control={control}
              rules={{
                required: "Value is required",
                min: { value: 0, message: "Value must be ≥ 0" },
              }}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Value"
                  type="number"
                  fullWidth
                  error={!!errors.value}
                  helperText={errors.value?.message}
                  onChange={(e) => field.onChange(parseFloat(e.target.value))}
                />
              )}
            />

            <Controller
              name="platform"
              control={control}
              rules={{ required: "Platform is required" }}
              render={({ field }) => (
                <FormControl fullWidth error={!!errors.platform}>
                  <InputLabel>Platform</InputLabel>
                  <Select {...field} label="Platform">
                    {PLATFORMS.map((p) => (
                      <MenuItem key={p} value={p}>
                        {p}
                      </MenuItem>
                    ))}
                  </Select>
                  {errors.platform && (
                    <FormHelperText>{errors.platform.message}</FormHelperText>
                  )}
                </FormControl>
              )}
            />
          </Box>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={handleClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={submitting}
            startIcon={
              submitting ? <CircularProgress size={16} /> : <AddIcon />
            }
          >
            {submitting ? "Adding…" : "Add Entry"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
