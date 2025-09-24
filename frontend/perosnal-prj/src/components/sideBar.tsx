import * as React from "react";
import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import CssBaseline from "@mui/material/CssBaseline";
import Divider from "@mui/material/Divider";
import Drawer from "@mui/material/Drawer";
import IconButton from "@mui/material/IconButton";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";

import MenuIcon from "@mui/icons-material/Menu";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import { useNavigate } from "react-router-dom";
import {
  CalendarIcon,
  MessageSquareIcon,
  FileTextIcon,
  CreditCardIcon,
  ClockIcon,
  HomeIcon,
  LogOutIcon,
  BellIcon,
} from "lucide-react";
import { store } from "../util/redux/store";
import { clearAuth } from "../util/redux/slice";
const drawerWidth = 260;

interface Props {
  /**
   * Injected by the documentation to work in an iframe.
   * Remove this when copying and pasting into your project.
   */
  window?: () => Window;
  content: React.ReactNode;
}

export default function SideBar(props: Props) {
  const [selectedIndex, setSelectedIndex] = React.useState<number>(
    parseInt(String(localStorage.getItem("sideBarIndex"))) || 0
  );
  const { window, content } = props;
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [isClosing, setIsClosing] = React.useState(false);
  const sidebarItems = [
    { text: "Dashboard", path: "", icon: <HomeIcon /> },
    {
      text: "Book Appointment",
      path: "Book_Appointment",
      icon: <CalendarIcon />,
    },
    { text: "Chat with Doctor", path: "chats", icon: <MessageSquareIcon /> },
    { text: "Medical Reports", path: "reports", icon: <FileTextIcon /> },
    { text: "Payments", path: "settings", icon: <CreditCardIcon /> },
    { text: "Appointment History", path: "settings", icon: <ClockIcon /> },
    { text: "Notifications", path: "settings", icon: <BellIcon /> },
  ];
  React.useEffect(() => {
    const savedIndex = parseInt(localStorage.getItem("sideBarIndex") || "0");
    navigate(sidebarItems[savedIndex].path);
  }, []);
  const handleDrawerClose = () => {
    setIsClosing(true);
    setMobileOpen(false);
  };

  const handleDrawerTransitionEnd = () => {
    setIsClosing(false);
  };

  const handleDrawerToggle = () => {
    if (!isClosing) {
      setMobileOpen(!mobileOpen);
    }
  };

  // React.useEffect(() => {
  //   navigate("");
  // }, []);
  const handleClick = (index: number, path: string) => {
    setSelectedIndex(index);
    localStorage.setItem("sideBarIndex", index.toString());
    navigate(path);
  };
  const drawer = (
    <Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <Toolbar disableGutters sx={{ height: "90px", pl: "15px" }}>
        <Box>
          <Typography fontWeight={800} fontSize={"20px"} variant="h2">
            MediCare
          </Typography>
          <Typography
            sx={{ color: "#4b5563" }}
            fontWeight={500}
            fontSize={"14px"}
          >
            Patient Portal
          </Typography>
        </Box>
      </Toolbar>

      <Divider />
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          height: "100%", // fills parent height
          justifyContent: "space-between", // pushes children apart
        }}
      >
        <List sx={{ paddingTop: "10px" }}>
          {sidebarItems.map((item, index) => (
            <ListItem disablePadding key={item.text} sx={{ p: "4px" }}>
              <ListItemButton
                selected={selectedIndex === index}
                onClick={() => {
                  handleClick(index, item.path);
                }}
                sx={{
                  height: "50px",
                  borderRadius: 2,
                  m: "0px 5px 0px 5px",
                  "&.Mui-selected": {
                    backgroundColor: "#DBE9FE", // custom selected bg
                  },
                }}
              >
                <ListItemIcon
                  sx={{
                    color: selectedIndex === index ? "#2563eb" : "#4b5563",

                    minWidth: 0,
                    marginRight: "13px",
                  }}
                >
                  {React.cloneElement(item.icon, { size: 20 })}
                </ListItemIcon>
                <ListItemText
                  primary={
                    <Typography
                      fontSize="16px"
                      fontWeight={480}
                      color={selectedIndex === index ? "#2563eb" : "#374151"}
                    >
                      {item.text}
                    </Typography>
                  }
                />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
        <Box>
          <Divider />

          <ListItem sx={{ padding: "20px", paddingBottom: "24px" }}>
            <ListItemButton
              onClick={() => {
                console.log("Logout clicked");
              }}
              sx={{
                height: "45px",
                borderRadius: 2,
                m: "0px 5px",
              }}
            >
              <ListItemIcon
                sx={{
                  color: "#4b5563",
                  fontSize: "25px",
                  minWidth: 0,
                  marginRight: "13px",
                }}
              >
                <LogOutIcon size={20} />
              </ListItemIcon>
              <ListItemText
                primary={
                  <Typography
                    fontSize="16px"
                    fontWeight={480}
                    color="#374151"
                    onClick={() => {
                      store.dispatch(clearAuth());
                      navigate("/login");
                    }}
                  >
                    Logout
                  </Typography>
                }
              />
            </ListItemButton>
          </ListItem>
        </Box>
      </Box>
    </Box>
  );

  // Remove this const when copying and pasting into your project.
  const container =
    window !== undefined ? () => window().document.body : undefined;

  return (
    <Box sx={{ display: "flex" }}>
      <CssBaseline />
      <AppBar
        position="fixed"
        sx={{
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          ml: { sm: `${drawerWidth}px` },
          bgcolor: "#FFFFFF",

          p: "0px",
          boxShadow: "0px 0.5px 10px 2px rgba(0, 0, 0, 0.1)", //boxShadow: "<x-offset> <y-offset> <blur-radius> <spread-radius> <color>"
        }}
      >
        <Toolbar
          sx={{
            height: "62px",
          }}
        >
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { sm: "none" } }}
          >
            <MenuIcon />
          </IconButton>
          <Typography
            noWrap
            component="div"
            fontWeight={700}
            sx={{ color: "black", fontSize: "25px" }}
          >
            {sidebarItems[selectedIndex].text}
          </Typography>
        </Toolbar>
      </AppBar>
      <Box
        component="nav"
        sx={{
          width: { sm: drawerWidth },
          flexShrink: { sm: 0 },
        }}
        aria-label="mailbox folders"
      >
        {/* The implementation can be swapped with js to avoid SEO duplication of links. */}
        <Drawer
          container={container}
          variant="temporary"
          open={mobileOpen}
          onTransitionEnd={handleDrawerTransitionEnd}
          onClose={handleDrawerClose}
          sx={{
            display: { xs: "block", sm: "none" },
            "& .MuiPaper-root-MuiDrawer-paper": {
              borderRight: "0px",
            },
            "& .MuiDrawer-paper": {
              boxSizing: "border-box",
              width: drawerWidth,

              boxShadow: "0px 0.5px 10px 2px rgba(0, 0, 0, 0.1)", //boxShadow: "<x-offset> <y-offset> <blur-radius> <spread-radius> <color>"
            },
          }}
          slotProps={{
            root: {
              keepMounted: true, // Better open performance on mobile.
            },
          }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: "none", sm: "block" },
            "& .MuiDrawer-paper": {
              boxSizing: "border-box",
              width: drawerWidth,
              boxShadow: "0px 0.5px 10px 2px rgba(0, 0, 0, 0.1)", //boxShadow: "<x-offset> <y-offset> <blur-radius> <spread-radius> <color>"
            },
          }}
          open
        >
          {drawer}
        </Drawer>
      </Box>
      <Box
        component="main"
        sx={{
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          mt: "64px",
          padding: "20px",
          flexGrow: 1,
          boxSizing: "border-box",
          display: "flex",
          gap: "28px",
        }}
      >
        {content}
      </Box>
    </Box>
  );
}
