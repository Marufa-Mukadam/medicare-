import { Box, Divider, IconButton, Typography } from "@mui/material";

import { Link } from "react-router-dom";
// import { useQuery } from "@tanstack/react-query";
// import { googleLogin } from "../util/queries/authQueries";
const handleGoogleLogin = () => {
  window.location.href = "http://localhost:3000/auth/login/google";
};
const socialButtons = [
  {
    name: "google",
    bg: "#FFFFFF",
    border: "#D1D5DA",
    icon: (
      <svg width="20" height="20" fill="black" viewBox="0 0 24 24">
        <path d="M12.545 10.239v3.821h5.445c-0.712 2.315-2.647 3.972-5.445 3.972-3.332 0-6.033-2.701-6.033-6.032s2.701-6.032 6.033-6.032c1.498 0 2.866 0.549 3.921 1.453l2.814-2.814c-1.787-1.676-4.188-2.707-6.735-2.707-5.522 0-10 4.478-10 10s4.478 10 10 10c8.396 0 10.249-7.85 9.426-11.748l-9.426 0.087z" />
      </svg>
    ),
    onclickFn: handleGoogleLogin,
  },
  {
    name: "facebook",
    bg: "#1877F2",
    border: "#D1D5DA",
    icon: (
      <svg width="20" height="20" fill="white" viewBox="0 0 24 24">
        <path d="M9.198 21.5h4v-8.01h3.604l.396-3.98h-4V7.5a1 1 0 0 1 1-1h3v-4h-3a5 5 0 0 0-5 5v2.01h-2l-.396 3.98h2.396v8.01Z" />
      </svg>
    ),
  },
  {
    name: "linkedin",
    bg: "#0077B5",
    border: "#D1D5DA",
    icon: (
      <svg width="20" height="20" fill="white" viewBox="0 0 24 24">
        <path d="M6.94 5a2 2 0 1 1-4-.002 2 2 0 0 1 4 .002zM7 8.48H3V21h4V8.48zm6.32 0H9.34V21h3.94v-6.57c0-3.66 4.77-4 4.77 0V21H22v-7.93c0-6.17-7.06-5.94-8.72-2.91l.04-1.68z" />
      </svg>
    ),
  },
];

const borderRadius = "13px";
export const OAuthRegistration = ({
  altText,
  linkToText,
  linkToPath,
}: {
  altText: string;
  linkToText: string;
  linkToPath: string;
}) => {
  return (
    <Box
      display={"flex"}
      flexDirection={"column"}
      gap={"20px"}
      sx={{ pt: "10px" }}
    >
      <Divider>
        <Typography
          sx={{
            fontSize: "20px",
            fontWeight: 350,
            color: "#6c7380ff",
            p: "0px 10px 0px 10px",
          }}
        >
          or continue with
        </Typography>
      </Divider>

      <Box
        sx={{
          display: "flex",
          width: "100%",
          gap: "20px",
          pt: "8px",
          pb: "8px",
        }}
      >
        {socialButtons.map((btn) => (
          <IconButton
            key={btn.name}
            aria-label={btn.name}
            sx={{
              height: "55px",
              width: "150px",
              backgroundColor: btn.bg,
              border: `1.5px solid ${btn.border}`,
              borderRadius,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              "&:hover": {
                backgroundColor: btn.bg, // disables hover effect
              },
            }}
            onClick={btn.onclickFn} // ✅ Set here
          >
            {btn.icon}
          </IconButton>
        ))}
      </Box>

      <Box
        sx={{
          display: "flex",
          gap: "10px",
          width: "100%",
          justifyContent: "center",
        }}
      >
        <Typography sx={{ fontSize: "19px", color: "#6c7380ff" }}>
          {altText}
        </Typography>
        <Link to={linkToPath} style={{ textDecoration: "none" }}>
          <Typography
            sx={{
              fontSize: "19px",
              color: "#0f1010ff",
              fontWeight: 500,
            }}
          >
            {linkToText}
          </Typography>
        </Link>
      </Box>
    </Box>
  );
};
