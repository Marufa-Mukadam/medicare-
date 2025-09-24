import {
  Avatar,
  Box,
  Button,
  Chip,
  Divider,
  InputAdornment,
  TextField,
  Typography,
} from "@mui/material";
import { Search } from "lucide-react";
import { useRef, useState } from "react";
import DatePickerValue from "../util/datePicker";
import CustomChip from "../util/customChips";
import {
  type availableDoctor,
  type CustomChipRef,
  type TimeSlot,
} from "../util/Data Types/appointment";
import { useBookSlot } from "../util/queries/authQueries";
import { toastInfo } from "../util/toast";

export const AppointmentSearchTab = ({
  ref,
  handleSpeciality,
  handleDoctor,
}: {
  ref: React.RefObject<HTMLInputElement | null>;
  handleSpeciality: any;
  handleDoctor: any;
}) => {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        boxShadow: "0px 3px 8px rgba(0, 0, 0, 0.08)",
        borderRadius: "10px",
        px: "25px",
        py: "20px",
        backgroundColor: "#ffff",
        gap: 0.5,
      }}
    >
      <Typography sx={{ fontSize: "14px", fontWeight: 600, color: "#374152" }}>
        Search Doctor
      </Typography>
      <TextField
        required
        autoComplete="off"
        placeholder="Search by name or speciality"
        sx={{
          "& .MuiOutlinedInput-root": {
            borderRadius: "8px",
            border: "1.5px solid #6c738056",
            // your desired grey
            minHeight: "45px",
            fontSize: "17px",
            height: "40px",
            paddingLeft: "10px",
            "&.Mui-focused": {
              border: "2px solid #2d62c6ef", // your desired grey
            },
            "& input::placeholder": {
              color: "#52555bff",
              fontSize: "17px",
              fontWeight: 500, // change this to whatever size you want
            },
            "& fieldset": {
              border: "none",
              // remove default
            },
          },
          "& .MuiOutlinedInput-input": {
            paddingLeft: 0,
          },
        }}
        id="outlined-basic"
        variant="outlined"
        fullWidth
        inputRef={ref}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment
                sx={{ marginLeft: "0px", p: "0px" }}
                position="start"
              >
                <Search size={19} color="#6c73808b"></Search>
              </InputAdornment>
            ),
            endAdornment: (
              <Button sx={{ fontSize: "15px" }} onClick={handleDoctor}>
                Search
              </Button>
            ),
          },
        }}
      />
      <Typography
        sx={{ fontSize: "14px", fontWeight: 600, mt: "15px", color: "#374152" }}
      >
        Filter by Specialty
      </Typography>
      <Box
        onClick={() => {
          handleSpeciality("Cardiology");
        }}
        sx={{ display: "flex", gap: "7px" }}
      >
        <Chip
          sx={{
            maxWidth: "20%",
            cursor: "pointer",
            "&:hover": {
              backgroundColor: "#EFF6FF",
              border: "1px solid #98c4ffff ",
            },
            fontWeight: 500,
          }}
          label="Cardiology"
          variant="outlined"
        />
      </Box>
    </Box>
  );
};

export const AvailableDoctors = ({
  data,
  handleSelectedDoctor,
}: {
  data: any;
  handleSelectedDoctor: (timeSlots: TimeSlot | undefined) => void;
}) => {
  const [selected, setSelected] = useState<number | null>(null);
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        boxShadow: "0px 3px 8px rgba(0, 0, 0, 0.08)",
        borderRadius: "10px",
        px: "25px",
        py: "20px",
        backgroundColor: "#ffff",
        gap: 0.5,
        maxHeight: "550px",
        overflowY: "auto", // ENABLING VERTICAL SCROLLING
      }}
    >
      <Typography
        sx={{ fontSize: "18px", fontWeight: 600, color: "#050505ff" }}
      >
        Available Doctors{" "}
      </Typography>

      {data.data &&
        data.data.map((doctor: availableDoctor, index: number) => (
          <Box
            key={doctor.id}
            sx={{
              border:
                selected === index
                  ? "1.5px solid #3B82F6"
                  : "1px solid #D1D5DA",
              height: "100px",
              borderRadius: "10px",
              display: "flex",
              width: "100%",
              mt: "10px",
              p: "20px",
              alignItems: "center",
              gap: 2,
              backgroundColor: selected === index ? "#EFF6FF" : "#fff",
              transition: "background 0.2s, border 0.2s",
              ":hover": {
                cursor: "pointer",
                backgroundColor: selected === index ? "#EFF6FF" : "#F9FAFB",
              },
            }}
            onClick={() => {
              setSelected(index);
              handleSelectedDoctor(doctor.timeSlots);
            }}
          >
            <Avatar sx={{ width: 67, height: 67 }}>
              <img
                src={"https://randomuser.me/api/portraits/women/76.jpg"}
                alt="Doctor Avatar"
                style={{
                  width: "100%",
                  height: "100%",
                  borderRadius: "50%",
                }}
              />
            </Avatar>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                width: "100%",
              }}
            >
              <Box sx={{ display: "flex", flexDirection: "column" }}>
                <Typography
                  sx={{
                    fontWeight: 600,
                    fontSize: "18px",
                    color: "#050505ff",
                  }}
                >
                  {doctor.name}
                </Typography>
                <Typography
                  sx={{
                    fontWeight: 400,
                    fontSize: "14px",
                    color: "#374152",
                  }}
                >
                  {doctor.specialty}
                </Typography>
              </Box>

              <Button
                size="small"
                variant={selected === index ? "contained" : "outlined"}
                sx={{
                  textTransform: "none",
                  fontSize: "17px",
                  padding: "0px",
                  width: selected === index ? "100px" : "80px",
                  backgroundColor: selected === index ? "#2863EB" : "inherit",
                  color: selected === index ? "#ffff" : "#2863EB ",
                  border: "1px solid#2863EB",
                  fontWeight: selected === index ? 600 : 500,
                }}
              >
                {selected === index ? "Selected" : "Select"}
              </Button>
            </Box>
          </Box>
        ))}
    </Box>
  );
};

export const AppointmentDetails = ({
  selectedDoctorSlot,
}: {
  selectedDoctorSlot: TimeSlot | undefined;
}) => {
  const bookSlot = useBookSlot();
  const chipRef = useRef<CustomChipRef>(null);
  const [selectedDate, setSelectedDate] = useState<string>();
  const handleSelectedDate = (date: string) => {
    setSelectedDate(date);
  };
  const handleSlotConfirmation = () => {
    if (chipRef.current?.getSelectedIndex) {
      bookSlot.mutate({ slotId: chipRef.current.getSelectedIndex });
    }
    else{
      toastInfo("Please select the slot")
    }
  };
  const result =
    selectedDoctorSlot &&
    Object.groupBy(selectedDoctorSlot, (slot: TimeSlot[number]) => {
      return new Date(slot.availableFrom).toISOString().split("T")[0];
    });

  return (
    <Box
      sx={{
        alignSelf: "flex-start",
        display: "flex",
        flexDirection: "column",
        boxShadow: "0px 3px 8px rgba(0, 0, 0, 0.08)",
        borderRadius: "10px",
        px: "25px",
        py: "20px",
        backgroundColor: "#ffff",
        gap: 2,
        flex: 1,
        maxHeight: "500px",
      }}
    >
      <Typography
        sx={{ fontSize: "18px", fontWeight: 600, color: "#050505ff" }}
      >
        Appointment Details{" "}
      </Typography>
      <Box>
        <Typography
          sx={{ fontSize: "14px", fontWeight: 600, color: "#374152" }}
        >
          Select Date
        </Typography>
        <DatePickerValue handleSelectedDate={handleSelectedDate} />
      </Box>
      <Box>
        <Typography
          sx={{ fontSize: "14px", fontWeight: 600, color: "#374152" }}
        >
          Select Time
        </Typography>

        {result && selectedDate && result[selectedDate] ? (
          <Box>
            <CustomChip slots={result[selectedDate]} ref={chipRef} />
          </Box>
        ) : selectedDate ? (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              mt: 1,
              color: "#374152",
            }}
          >
            Oops no slots available at the moment...
          </Typography>
        ) : (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              mt: 1,
              color: "#374152",
            }}
          >
            Please select date to view available slots timmings
          </Typography>
        )}
        <Divider sx={{ mt: 2, mb: 2 }}></Divider>

        <Typography
          sx={{ fontSize: "18px", fontWeight: 600, color: "#050505ff" }}
        >
          Appointment Details{" "}
        </Typography>
        <Typography
          sx={{
            fontSize: "14px",
            fontWeight: 500,
            color: "#374152b4",
            mt: 1,
            mb: 2,
          }}
        >
          Please select a doctor, date, and time to complete your booking{" "}
        </Typography>
        <Button
          fullWidth
          variant="outlined"
          sx={{ height: "40px", textTransform: "none" }}
          onClick={handleSlotConfirmation}
        >
          Confirm
        </Button>
      </Box>
    </Box>
  );
};
