import {
  Box,
  Button,
  FormControl,
  FormHelperText,

  MenuItem,
  Select,
  Typography,
} from "@mui/material";
import Divider from "@mui/material/Divider";
import { useUploadReport } from "../util/queries/uploadReports";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getAppointments } from "../util/queries/authQueries";
import type { appointmentsBooked } from "../util/Data Types/chats";

export const SelectedReportsList = ({
  files,
  handleClearFiles,
}: {
  files: File[];
  handleClearFiles: () => void;
}) => {
  const uploadFile = useUploadReport();
  const [doctorId, setDoctorId] = useState<string|null>(null);

  const [dropdownError, setDropdownError] = useState<string | null>(null);
  const { data } = useQuery({
    queryKey: ["getSlot"],
    queryFn: getAppointments,
    staleTime: 5000,
  });
  const handleSubmit = () => {
    if (!files) return;
    if (!doctorId) {
      setDropdownError("Please select the doctor ");
      return;
    }
    uploadFile.mutate({
      reports: Array.from(files), // convert FileList → File[]
      drId:doctorId,
    });
    handleClearFiles();
  };
  return (
    <>
      <Box
        sx={{
          border: "1px solid #D1D5DB",
          borderRadius: "10%",
          width: "90%",
          p: "20px",
          pb: "30px",
          backgroundColor: "#F9FAFB",
        }}
      >
        <Box>
          <Typography sx={{ fontSize: "18px", fontWeight: 600 }}>
            Selected Files ({files.length})
          </Typography>

          {[...files]?.map((item: File, index: number) => (
            <Box
              key={index}
              sx={{
                width: "100%",
                borderBottom: "1px solid #E5E7EB",
                mt: "10px",
              }}
            >
              <Typography sx={{ fontSize: "13px", fontWeight: 500 }}>
                {item.name}
              </Typography>
              <Divider sx={{ width: "100%", mt: "5px", opacity: "50%" }} />
            </Box>
          ))}
        </Box>
      </Box>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          width: "90%",
          gap: "20px",
          mt: "10px",
          flexDirection: "column",
        }}
      >
        <Typography sx={{ fontSize: "18px", fontWeight: 500 }}>
          Assign to doctor
        </Typography>
        <FormControl fullWidth required error={Boolean(dropdownError)}>
          <Select
            value={doctorId ?? ""} // controlled
            onChange={(e) => {
              setDoctorId(e.target.value);
              setDropdownError(null)
            }}
            displayEmpty
            sx={{
              height: 50,
            }}
          >
            <MenuItem value="" disabled>
              Select Doctor
            </MenuItem>
            {data?.data?.upcomingAppointments?.length > 0 &&
              data.data.upcomingAppointments.map((item: appointmentsBooked) => (
                <MenuItem key={item.appointmentId} value={item.doctorId}>
                  {item.doctorName}
                </MenuItem>
              ))}
          </Select>
          {dropdownError && <FormHelperText>{dropdownError}</FormHelperText>}
        </FormControl>
      </Box>

      <Box sx={{ display: "flex", width: "90%", gap: "20px", mt: "10px" }}>
        <Button
          sx={{
            flex: 1,
            backgroundColor: "#D1D5DB",
            borderRadius: "5px",
            textTransform: "none",
            color: "black",
          }}
          onClick={handleClearFiles}
        >
          Cancel
        </Button>
        <Button
          sx={{
            flex: 5,
            backgroundColor: "#34A34A",
            borderRadius: "5px",
            textTransform: "none",
            color: "black",
          }}
          onClick={handleSubmit}
        >
          Send Files
        </Button>
      </Box>
    </>
  );
};
