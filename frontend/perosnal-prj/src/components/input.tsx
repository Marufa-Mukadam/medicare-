import { Box, TextField, Typography, InputAdornment } from "@mui/material";

export const InputValue = ({
  text,
  inputRef,
  placeHolder,
  startAdornmentIcon,
}: {
  text: string;
  inputRef: React.Ref<HTMLInputElement>;
  placeHolder: string;
  startAdornmentIcon: React.ReactNode;
}) => {
  return (
    <Box sx={{ display: "flex", gap: "5px", flexDirection: "column" }}>
      <Typography sx={{ fontWeight: "450", fontSize: "18px" }}>
        {text}
      </Typography>
      <TextField
        required
        autoComplete="off"
        placeholder={placeHolder}
        sx={{
          "& .MuiOutlinedInput-root": {
            borderRadius: "12px",
            border: "1.5px solid #6c738055", // your desired grey
            // paddingRight: "8px",
            // paddingLeft: "8px",
            "&.Mui-focused": {
              border: "2px solid #494c52b1", // your desired grey
            },
            "& input::placeholder": {
              fontSize: "20px", // change this to whatever size you want
            },
            "& fieldset": {
              border: "none",
              // remove default
            },
          },
        }}
        id="outlined-basic"
        variant="outlined"
        fullWidth
        inputRef={inputRef}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                {startAdornmentIcon}
              </InputAdornment>
            ),
          },
        }}
      />
    </Box>
  );
};
