import { useState, useEffect } from "react";
import {
  Container, Typography, Box, CircularProgress, Alert,
  AppBar, Toolbar, Button, Slider, Divider, Chip,
  FormControl, InputLabel, Select, MenuItem, Stack,
} from "@mui/material";
import NotificationsIcon from "@mui/icons-material/Notifications";
import StarIcon from "@mui/icons-material/Star";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import Link from "next/link";
import { useNotifications } from "../hooks/useNotifications";
import { getPriorityNotifications } from "../api/notifications";
import NotificationCard from "../components/NotificationCard";
import { Log } from "../utils/logger";

export default function PriorityInboxPage() {
  const [topN, setTopN] = useState(10);
  const [typeFilter, setTypeFilter] = useState("");

  const { notifications, loading, error, viewedIds, markViewed } = useNotifications();

  // Priority is computed from unread only, then optionally filtered by type
  const unread = notifications.filter((n) => !viewedIds.has(n.ID));
  const prioritized = getPriorityNotifications(unread, topN);
  const filtered = typeFilter
    ? prioritized.filter((n) => n.Type === typeFilter)
    : prioritized;

  useEffect(() => {
    Log("frontend", "info", "page", "Priority Inbox page loaded");
  }, []);

  return (
    <>
      <AppBar position="sticky" elevation={1} sx={{ bgcolor: "secondary.main" }}>
        <Toolbar>
          <StarIcon sx={{ mr: 1 }} />
          <Typography variant="h6" fontWeight={700} flex={1}>
            Priority Inbox
          </Typography>
          <Button
            component={Link}
            href="/"
            color="inherit"
            startIcon={<ArrowBackIcon />}
          >
            All Notifications
          </Button>
        </Toolbar>
      </AppBar>

      <Container maxWidth="md" sx={{ py: 3 }}>
        <Box mb={3}>
          <Typography variant="h5" fontWeight={700} gutterBottom>
            Priority Inbox
          </Typography>
          <Typography variant="body2" color="text.secondary" mb={2}>
            Showing top unread notifications ranked by importance (Placement &gt; Result &gt; Event) and recency.
          </Typography>

          <Stack direction={{ xs: "column", sm: "row" }} spacing={3} alignItems={{ sm: "center" }}>
            <Box flex={1}>
              <Typography variant="body2" fontWeight={600} mb={0.5}>
                Show top N: <b>{topN}</b>
              </Typography>
              <Slider
                value={topN}
                min={5}
                max={30}
                step={5}
                marks
                onChange={(_, v) => setTopN(v as number)}
                valueLabelDisplay="auto"
                color="secondary"
                sx={{ maxWidth: 260 }}
              />
            </Box>
            <FormControl size="small" sx={{ minWidth: 160 }}>
              <InputLabel>Filter by Type</InputLabel>
              <Select
                value={typeFilter}
                label="Filter by Type"
                onChange={(e) => setTypeFilter(e.target.value)}
              >
                <MenuItem value="">All Types</MenuItem>
                <MenuItem value="Placement">Placement</MenuItem>
                <MenuItem value="Result">Result</MenuItem>
                <MenuItem value="Event">Event</MenuItem>
              </Select>
            </FormControl>
          </Stack>
        </Box>

        <Box display="flex" alignItems="center" gap={1} mb={2}>
          <Chip
            label={`${filtered.length} notifications`}
            color="secondary"
            size="small"
          />
          <Typography variant="caption" color="text.secondary">
            Priority order: Placement → Result → Event, then by recency
          </Typography>
        </Box>

        <Divider sx={{ mb: 2 }} />

        {loading && (
          <Box display="flex" justifyContent="center" py={6}>
            <CircularProgress color="secondary" />
          </Box>
        )}

        {error && <Alert severity="error">{error}</Alert>}

        {!loading && !error && filtered.length === 0 && (
          <Alert severity="success">
            🎉 You're all caught up! No unread priority notifications.
          </Alert>
        )}

        {!loading &&
          filtered.map((n, idx) => (
            <Box key={n.ID} display="flex" alignItems="flex-start" gap={1}>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ minWidth: 24, mt: 2.5, fontWeight: 700 }}
              >
                #{idx + 1}
              </Typography>
              <Box flex={1}>
                <NotificationCard
                  notification={n}
                  viewed={viewedIds.has(n.ID)}
                  onMarkViewed={markViewed}
                />
              </Box>
            </Box>
          ))}
      </Container>
    </>
  );
}
