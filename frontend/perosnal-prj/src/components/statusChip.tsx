import { Typography, Box } from "@mui/material";
import { CheckIcon, Clock } from "lucide-react";

export const StatusChip = ({ status }: { status: "pending" | "reviewed" }) => {
  if (status === "pending") {
    return (
      <Box
        sx={{
          backgroundColor: "#FEF7ED",
          display: "flex",
          gap: 1,
          alignItems: "center",
          justifyContent: "center",
          borderRadius: "20px",
          width: "100px",
        }}
      >
        <Clock size={15} color="#EA580D" />
        <Typography
          sx={{
            fontSize: "15px",
            fontWeight: 500,
            color: "#EA580D",
          }}
        >
          {status}
        </Typography>{" "}
      </Box>
    );
  }
  return (
    <Box
      sx={{
        backgroundColor: "#F0FDF4",
        display: "flex",
        gap: 1,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: "5px",
        width: "90px",
      }}
    >
      <CheckIcon size={15} color="#16A349" />
      <Typography
        sx={{
          fontSize: "15px",
          fontWeight: 500,
          color: "#16A349",
        }}
      >
        {status}
      </Typography>{" "}
    </Box>
  );
};
