import {
  Card,
  CardContent,
  Typography,
  Chip,
  Box,
  IconButton,
  Tooltip,
} from "@mui/material";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import WorkIcon from "@mui/icons-material/Work";
import SchoolIcon from "@mui/icons-material/School";
import EventIcon from "@mui/icons-material/Event";
import { Notification } from "../api/notifications";
import { Log } from "../utils/logger";

interface Props {
  notification: Notification;
  viewed: boolean;
  onMarkViewed: (id: string) => void;
}

const TYPE_CONFIG = {
  Placement: { color: "success" as const, icon: <WorkIcon fontSize="small" /> },
  Result: { color: "warning" as const, icon: <SchoolIcon fontSize="small" /> },
  Event: { color: "info" as const, icon: <EventIcon fontSize="small" /> },
};

export default function NotificationCard({ notification, viewed, onMarkViewed }: Props) {
  const config = TYPE_CONFIG[notification.Type] ?? TYPE_CONFIG.Event;
  const date = new Date(notification.Timestamp);

  const handleMark = async () => {
    onMarkViewed(notification.ID);
    await Log("frontend", "info", "component", `User marked notification ${notification.ID} as viewed`);
  };

  return (
    <Card
      variant="outlined"
      sx={{
        mb: 1.5,
        opacity: viewed ? 0.6 : 1,
        borderLeft: viewed ? "4px solid #ccc" : `4px solid`,
        borderLeftColor: viewed ? "grey.300" : `${config.color}.main`,
        transition: "all 0.2s ease",
        "&:hover": { boxShadow: 3 },
        bgcolor: viewed ? "grey.50" : "background.paper",
      }}
    >
      <CardContent sx={{ py: 1.5, "&:last-child": { pb: 1.5 } }}>
        <Box display="flex" alignItems="flex-start" justifyContent="space-between" gap={1}>
          <Box flex={1}>
            <Box display="flex" alignItems="center" gap={1} mb={0.5}>
              <Chip
                icon={config.icon}
                label={notification.Type}
                color={config.color}
                size="small"
                variant={viewed ? "outlined" : "filled"}
              />
              {!viewed && (
                <Chip label="NEW" size="small" color="error" sx={{ fontSize: "0.6rem", height: 18 }} />
              )}
            </Box>
            <Typography variant="body1" fontWeight={viewed ? 400 : 600}>
              {notification.Message}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {date.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
            </Typography>
          </Box>
          <Tooltip title={viewed ? "Already viewed" : "Mark as viewed"}>
            <span>
              <IconButton size="small" onClick={handleMark} disabled={viewed}>
                {viewed ? (
                  <CheckCircleIcon fontSize="small" color="disabled" />
                ) : (
                  <CheckCircleOutlineIcon fontSize="small" color="primary" />
                )}
              </IconButton>
            </span>
          </Tooltip>
        </Box>
      </CardContent>
    </Card>
  );
}
