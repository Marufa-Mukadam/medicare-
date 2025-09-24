import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { createBrowserRouter, Outlet, RouterProvider } from "react-router-dom";
import RegistrationPage from "./pages/RegistrationPage.tsx";
import LoginPage from "./pages/loginPage.tsx";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ToastContainer } from "react-toastify";
import { Dashboard } from "./pages/dashboard.tsx";
import { OAuthCallback } from "./components/oAuthCallback.tsx";
import { ThemeProvider } from "@mui/material/styles";
import theme from "./util/theme.ts";
import { ActivateAccount } from "./components/activateAccount.tsx";
import { ResetPassword } from "./pages/resetPassword.tsx";
import SideBar from "./components/sideBar.tsx";
import { Reports } from "./pages/reports.tsx";
import { Chats } from "./pages/chats.tsx";
import { dashboardLoader, publicLoader } from "./util/dashboardLoader.ts";
import { BookAppointment } from "./pages/appointment.tsx";
import { PersistGate } from "redux-persist/integration/react";

import { store ,persistor} from "./util/redux/store.ts";
import { Provider } from "react-redux";

const queryClient = new QueryClient();
const router = createBrowserRouter([
  {
    path: "/signup",
    loader: publicLoader,

    element: <RegistrationPage />,
    errorElement: <div>404 Not Found</div>,
  },
  {
    path: "/login",
    loader: publicLoader,

    element: <LoginPage />,
    errorElement: <div>404 Not Foundaa</div>,
  },
  {
    path: "/dashboard",
    loader: dashboardLoader,
    element: <SideBar content={<Outlet />} />,
    children: [
      {
        index: true,
        element: <Dashboard />,
      },
      {
        path: "Book_Appointment",
        element: <BookAppointment />,
      },
      {
        path: "chats",
        element: <Chats />,
      },
      {
        path: "reports",
        element: <Reports />,
      },
    ],
    errorElement: <div>404 Not Found</div>,
  },
  {
    path: "/oAuth/callback",
    element: <OAuthCallback />,
    errorElement: <div>404 not found</div>,
  },
  {
    path: "/authenticate/activateUser/:token",

    element: <ActivateAccount type="user" />,
    errorElement: <div>404 not found</div>,
  },
  {
    path: "/authenticate/activateDoctor/:token",

    element: <ActivateAccount type="doctor" />,
    errorElement: <div>404 not found</div>,
  },
  {
    path: "authenticate/resetPassword/:token",

    element: <ResetPassword />,
    errorElement: <div>404 not found</div>,
  },
]);

createRoot(document.getElementById("root")!).render(
  <Provider store={store}>
     <PersistGate loading={null} persistor={persistor}>
    <ThemeProvider theme={theme}>
      <QueryClientProvider client={queryClient}>
        <ToastContainer />

        <RouterProvider router={router}></RouterProvider>
      </QueryClientProvider>
    </ThemeProvider>
    </PersistGate>
  </Provider>
);
