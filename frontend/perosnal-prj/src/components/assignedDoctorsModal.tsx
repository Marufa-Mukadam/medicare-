import {
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  Typography,
  Box,
  Avatar,

  Divider,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import type { IReportStatus } from "../util/Data Types/reports";
import { StatusChip } from "./statusChip";


interface Props {
  open: boolean;
  onClose: () => void;
  doctors: IReportStatus[];
}



export default function AssignedDoctorsModal({
  open,
  onClose,
  doctors,
}: Props) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      {/* Header */}
      <DialogTitle
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Typography variant="h6" fontWeight={600}>
          Previously Assigned Doctors
        </Typography>
        <IconButton onClick={onClose} size="small">
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <Divider />

      {/* Content */}
      <DialogContent>
        {doctors.map((doc) => (
          <Box
            key={doc.id}
            sx={{
              display: "flex",
              alignItems: "center",
              mb: 2,
              p: 1.5,
              borderRadius: 2,
              bgcolor: "background.paper",
              boxShadow: 1,
              gap: 2,
            }}
          >
            {/* Avatar */}
            <Avatar sx={{ width: 50, height: 50, fontSize: "25px" }}>
              {" "}
              {doc?.doctor?.name?.split("")[0].toUpperCase()}
            </Avatar>
            {/* Info */}
            <Box
              flex={1}
              display="flex"
              alignItems="center"
              justifyContent="space-between"
            >
              <Box>
                <Typography fontWeight={600}>{doc.doctor.name}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {doc.doctor.speciality.tags}
                </Typography>
              </Box>
              <StatusChip status={doc.status} />
            </Box>
          </Box>
        ))}
      </DialogContent>
    </Dialog>
  );
}
