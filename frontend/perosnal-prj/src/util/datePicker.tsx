import * as React from "react";
import { Dayjs } from "dayjs";
import { DemoContainer } from "@mui/x-date-pickers/internals/demo";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";

export default function DatePickerValue({
  handleSelectedDate,
}: {
  handleSelectedDate: (date: string) => void;
}) {
  const [value, setValue] = React.useState<Dayjs | null>(null);
  console.log("selected value", value?.format("YYYY-MM-DD"));
  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <DemoContainer components={["DatePicker"]}>
        <DatePicker
          value={value}
          onChange={(newValue) => {
            if (newValue) {
              setValue(newValue);
              handleSelectedDate(newValue?.format("YYYY-MM-DD"));
            }
          }}
          format="MM/DD/YYYY"
          slotProps={{
            textField: {
              size: "small",
              // still lowercase for fallback
              sx: {
                width: "100%",
                // For actual typed value
                "& input": {
                  textTransform: "lowercase",
                },
                // For the placeholder mask text
                "& .MuiInputBase-input::placeholder": {
                  textTransform: "lowercase",
                },
                // For MUI DatePicker's mask text
                "& .MuiInputBase-input": {
                  textTransform: "lowercase",
                },
              },
            },
          }}
        />
      </DemoContainer>
    </LocalizationProvider>
  );
}
