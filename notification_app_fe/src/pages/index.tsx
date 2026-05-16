import { useState, useEffect } from "react";
import {
  Container, Typography, Box, CircularProgress, Alert,
  FormControl, InputLabel, Select, MenuItem, Pagination,
  AppBar, Toolbar, Button, Badge, Divider, Stack,
} from "@mui/material";
import NotificationsIcon from "@mui/icons-material/Notifications";
import StarIcon from "@mui/icons-material/Star";
import MarkEmailReadIcon from "@mui/icons-material/MarkEmailRead";
import Link from "next/link";
import { useNotifications } from "../hooks/useNotifications";
import NotificationCard from "../components/NotificationCard";
import { Log } from "../utils/logger";

const PAGE_SIZE = 10;

export default function AllNotificationsPage() {
  const [typeFilter, setTypeFilter] = useState("");
  const [page, setPage] = useState(1);

  const { notifications, loading, error, viewedIds, markViewed, markAllViewed } =
    useNotifications({ notification_type: typeFilter || undefined });

  const unreadCount = notifications.filter((n) => !viewedIds.has(n.ID)).length;

  const paginated = notifications.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const totalPages = Math.ceil(notifications.length / PAGE_SIZE);

  useEffect(() => {
    Log("frontend", "info", "page", "All Notifications page loaded");
  }, []);

  useEffect(() => {
    setPage(1);
  }, [typeFilter]);

  return (
    <>
      <AppBar position="sticky" elevation={1}>
        <Toolbar>
          <NotificationsIcon sx={{ mr: 1 }} />
          <Typography variant="h6" fontWeight={700} flex={1}>
            Campus Notifications
          </Typography>
          <Button
            component={Link}
            href="/priority"
            color="inherit"
            startIcon={<StarIcon />}
            sx={{ mr: 1 }}
          >
            Priority Inbox
          </Button>
        </Toolbar>
      </AppBar>

      <Container maxWidth="md" sx={{ py: 3 }}>
        <Box display="flex" alignItems="center" justifyContent="space-between" mb={2} flexWrap="wrap" gap={1}>
          <Box>
            <Typography variant="h5" fontWeight={700}>
              All Notifications
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {unreadCount} unread · {notifications.length} total
            </Typography>
          </Box>
          <Stack direction="row" spacing={1}>
            <FormControl size="small" sx={{ minWidth: 140 }}>
              <InputLabel>Filter by Type</InputLabel>
              <Select
                value={typeFilter}
                label="Filter by Type"
                onChange={(e) => setTypeFilter(e.target.value)}
              >
                <MenuItem value="">All</MenuItem>
                <MenuItem value="Placement">Placement</MenuItem>
                <MenuItem value="Result">Result</MenuItem>
                <MenuItem value="Event">Event</MenuItem>
              </Select>
            </FormControl>
            <Button
              variant="outlined"
              size="small"
              startIcon={<MarkEmailReadIcon />}
              onClick={markAllViewed}
              disabled={unreadCount === 0}
            >
              Mark All Read
            </Button>
          </Stack>
        </Box>

        <Divider sx={{ mb: 2 }} />

        {loading && (
          <Box display="flex" justifyContent="center" py={6}>
            <CircularProgress />
          </Box>
        )}

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        {!loading && !error && paginated.length === 0 && (
          <Alert severity="info">No notifications found.</Alert>
        )}

        {!loading && paginated.map((n) => (
          <NotificationCard
            key={n.ID}
            notification={n}
            viewed={viewedIds.has(n.ID)}
            onMarkViewed={markViewed}
          />
        ))}

        {totalPages > 1 && (
          <Box display="flex" justifyContent="center" mt={3}>
            <Pagination
              count={totalPages}
              page={page}
              onChange={(_, v) => setPage(v)}
              color="primary"
            />
          </Box>
        )}
      </Container>
    </>
  );
}
