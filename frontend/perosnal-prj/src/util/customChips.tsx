import { useState, forwardRef, useImperativeHandle } from "react";
import { Box } from "@mui/material";
import { Timer } from "lucide-react";
import type { CustomChipRef, TimeSlot } from "./Data Types/appointment";
import { formatAmPmWithoutTime } from "./formatDate";

function CustomChip(
  {
    slots,
  }: {
    slots: TimeSlot;
  },
  ref: React.Ref<CustomChipRef>
) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  useImperativeHandle(ref, () => {
    return { getSelectedIndex: selectedIndex };
  });
  return (
    <Box display="flex" flexDirection="column" gap={1}>
      {slots.map((item, index) => (
        <Box
          key={index}
          sx={{
            mt: 1,
            borderRadius: "6px",
            fontSize: "12px",
            fontWeight: 700,
            width: "100%",
            height: "75%",
            border: "1px solid rgba(0, 0, 0, 0.23)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            px: 1,
            backgroundColor:
              selectedIndex === item.id ? "#2463EB" : "transparent",
            color: selectedIndex === item.id ? "#ffff" : "black",
            cursor: "pointer",
            ":hover": {
              backgroundColor:
                selectedIndex === item.id ? "#2463EB" : "#EEF6FF",
            },
          }}
          onClick={() => {
            setSelectedIndex(item.id);
          }}
        >
          {/* Left side */}
          <Box display="flex" alignItems="center" gap={0.5}>
            <Timer
              size={15}
              color={selectedIndex === item.id ? "#ffff" : "#080808ff"}
            />
            <span
              style={{
                fontWeight: 500,
                fontSize: "14px",
                padding: "6px",
                color: selectedIndex === item.id ? "#ffff" : "#080808ff",
              }}
            >
              {item.availableFrom.split("T")[1].split(".")[0]}{" "}
              {formatAmPmWithoutTime(item.availableFrom.toString())}
            </span>
            <span
              style={{
                fontWeight: 500,
                fontSize: "14px",
                padding: "6px",
                color: selectedIndex === item.id ? "#ffff" : "#080808ff",
              }}
            >
              To
            </span>{" "}
            <span
              style={{
                fontWeight: 500,
                fontSize: "14px",
                padding: "6px",
                color: selectedIndex === item.id ? "#ffff" : "#080808ff",
              }}
            >
              {item.availableTo.split("T")[1].split(".")[0]}{" "}
              {formatAmPmWithoutTime(item.availableTo.toString())}
            </span>
          </Box>

          {/* Right side */}
          <span
            style={{
              fontWeight: 500,
              fontSize: "12px",
              color: selectedIndex === item.id ? "#ffff" : "#080808ff",
            }}
          >
            {item.capacity} slots left
          </span>
        </Box>
      ))}
    </Box>
  );
}

export default forwardRef(CustomChip);
