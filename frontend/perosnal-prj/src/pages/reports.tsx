import {
  Avatar,
  Box,
  Button,
  Divider,
  MenuItem,
  Select,
  Typography,
} from "@mui/material";
import {
  UploadIcon,
  XIcon,

  // ClockIcon,
  FileTextIcon,
  User,
} from "lucide-react";
import { sharingInstruction } from "../data/staticData";
import { useRef, useState } from "react";
import { SelectedReportsList } from "../components/fileList";
import { toastError } from "../util/toast";
import { useQuery } from "@tanstack/react-query";
import {
  getReports,
  useDeleteReport,
  useUpdateReport,
} from "../util/queries/uploadReports";
import { getAppointments } from "../util/queries/authQueries";
import type { appointmentsBooked } from "../util/Data Types/chats";
import AssignedDoctorsModal from "../components/assignedDoctorsModal"; // ✅ import
import type { IReportStatus } from "../util/Data Types/reports";
import { StatusChip } from "../components/statusChip";

export const Reports = () => {
  const [files, setFiles] = useState<File[] | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [editing, setEditing] = useState(false);
  const [selectedDoctor, setSelectedDoctorId] = useState<string | null>(null);
  const [previouslyAssignedDoctors, setPreviousAssignedDoctors] = useState<
    IReportStatus[] | []
  >([]);
  const [reportId, setSelectedReportId] = useState<number>();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const updateReport = useUpdateReport();
  const deleteReport = useDeleteReport();
  const allowedTypes = [
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/svg+xml",
    "application/pdf",
  ];
  const validateFiles = (files: FileList) => {
    const validFiles: File[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (allowedTypes.includes(file.type)) {
        validFiles.push(file);
      } else {
        toastError(`Unsupported file type: ${file.name}`);
      }
    }
    return validFiles;
  };

  const handleClearFiles = () => {
    setFiles(null);
  };

  const handleBrowseFileClick = () => {
    if (inputRef.current) {
      inputRef.current.click(); // opens file picker
    }
  };

  const handleFileChange = (e: any) => {
    setFiles(e.target.files);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);

    if (e.dataTransfer.files) {
      const validFiles = validateFiles(e.dataTransfer.files);
      setFiles(validFiles);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = () => {
    setDragActive(false);
  };

  const handleDeleteReport = (id: number) => {
    deleteReport.mutate({ id });
  };
  const handleUpdateReport = (reportId: string) => {
    setEditing(false);

    if (!selectedDoctor) return;
    updateReport.mutate({
      id: reportId,
      doctorId: parseInt(selectedDoctor),
    });
  };
  const { data } = useQuery({
    queryKey: ["getReports"],
    queryFn: getReports,
  });

  const appointments = useQuery({
    queryKey: ["getSlot"],
    queryFn: getAppointments,
    staleTime: 5000,
  });

  return (
    <>
      <Box
        sx={{
          display: "flex",
          flexDirection: "row", // side by side instead of stacked
          gap: "20px",
          width: "100%", // container takes available space
          alignItems: "flex-start",
        }}
      >
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: "30px",
            width: "2000px",
          }}
        >
          <Box
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            sx={{
              border: dragActive ? "2px dashed #2463EB" : "2px dashed #9CA3AF",
              width: "100%",
              minHeight: "320px", //  at least 320px tall

              backgroundColor: dragActive ? "#EEF2FF" : "#FFFF",
              display: "flex",
              alignItems: "center",
              justifyContent: !files ? "center" : undefined,
              flexDirection: "column",
              borderRadius: "8px",
              boxShadow: "0px 3px 8px rgba(0, 0, 0, 0.08)",
              pt: !files ? "20px" : "20px",
              pb: "40px",
              gap: "10px",
              cursor: "pointer",
            }}
          >
            {!files && (
              <Box
                sx={{
                  width: "60px",
                  height: "60px",
                  backgroundColor: "#DBE9FE",
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <UploadIcon size={25} color="#2463EB" />
              </Box>
            )}
            <Typography sx={{ fontSize: "18px", fontWeight: 600 }}>
              Upload your medical reports
            </Typography>
            {!files ? (
              <>
                <Typography
                  sx={{ fontSize: "17px", color: "#4B5563", fontWeight: 500 }}
                >
                  Drag and drop your files here, or click to browse
                </Typography>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexDirection: "column",
                    gap: "6px",
                  }}
                >
                  <input
                    type="file"
                    ref={inputRef}
                    style={{ display: "none" }}
                    multiple
                    onChange={handleFileChange}
                    accept=".svg,.pdf,.jpeg,.jpg,.png"
                  />

                  <Button
                    variant="contained"
                    sx={{
                      backgroundColor: "#2463EB",
                      "&:hover": {
                        backgroundColor: "#1054e6ff",
                      },
                      borderRadius: "10px",
                      height: "35px",
                      textTransform: "none",
                      fontWeight: 500,
                      fontSize: "17px",
                    }}
                    onClick={handleBrowseFileClick}
                  >
                    {" "}
                    Browse Files
                  </Button>

                  <Typography
                    sx={{ fontSize: "14px", color: "#4B5563", fontWeight: 500 }}
                  >
                    Supported formats: PDF, JPEG, PNG, DICOM
                  </Typography>
                </Box>{" "}
              </>
            ) : (
              <SelectedReportsList
                files={files}
                handleClearFiles={handleClearFiles}
              />
            )}
          </Box>
          <Box
            sx={{
              width: "100%",
              maxHeight: "600px",
              overflowY: "auto", // makes the whole box scroll
              backgroundColor: "#ffffff",
              display: "flex",
              flexDirection: "column",
              borderRadius: "8px",
              boxShadow: "0px 4px 8px rgba(0, 0, 0, 0.08)",
              p: "30px",
              pb: "0px",
              gap: "12px",
            }}
          >
            <Typography sx={{ fontSize: "18px", fontWeight: 600, mb: "10px" }}>
              Your Reports
            </Typography>
            {data &&
              data?.data?.getUserReports.reports.map((item: any) => (
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    p: "15px",
                    pb: "0px",
                    width: "100%",
                    border: "1px solid #D1D5DA",
                    // border: "1px solid red",
                    minHeight: "150px",
                    borderRadius: "10px",
                    mb: "12px",
                    height: "auto",
                    alignSelf: "stretch",
                    flex: "0 0 auto", // prevents flexbox from squashing it
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                    }}
                  >
                    <Box
                      sx={{
                        width: "55px",
                        height: "55px",
                        borderRadius: "8%",
                        backgroundColor: "#F3F4F6",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <FileTextIcon size={25} color="#4B5563" />
                    </Box>

                    <Box
                      sx={{
                        display: "flex",
                        width: "100%",
                        alignItems: "center",
                        justifyContent: "space-between",
                        ml: "15px",
                      }}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          flexDirection: "column",
                          ml: "5px",
                        }}
                      >
                        <Typography sx={{ fontSize: "18px", fontWeight: 650 }}>
                          {item?.imageLink?.split("/")?.pop()}
                        </Typography>
                        <Box
                          sx={{
                            display: "flex",
                            gap: "15px",
                          }}
                        >
                          <Typography
                            sx={{
                              fontSize: "16px",
                              fontWeight: 450,
                              color: "#4B5563",
                            }}
                          >
                            Uploaded: June 28, 2023
                          </Typography>
                        </Box>
                      </Box>

                      <Box sx={{ display: "flex", gap: "30px", mr: "15px" }}>
                        {/* <FileIcon size={25} color="#2463EB" /> */}
                        <XIcon
                          size={25}
                          color="#DC2625"
                          cursor={"pointer"}
                          onClick={() => {
                            handleDeleteReport(item.id);
                          }}
                        />
                      </Box>
                    </Box>
                  </Box>
                  <Divider sx={{ mt: "10px" }} />

                  {editing && item.id === reportId ? (
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        p: "9px",
                        pl: "10px",
                      }}
                    >
                      <Select
                        key={item.id}
                        value={selectedDoctor ?? ""} // controlled
                        onChange={(e) => {
                          setSelectedDoctorId(e.target.value);
                        }}
                        displayEmpty
                        sx={{
                          height: 50,
                          width: "100%",
                        }}
                      >
                        <MenuItem value="" disabled>
                          Select Doctor
                        </MenuItem>
                        {appointments?.data?.data?.upcomingAppointments
                          ?.length > 0 &&
                          appointments?.data.data.upcomingAppointments.map(
                            (item: appointmentsBooked) => (
                              <MenuItem
                                key={item.appointmentId}
                                value={item.doctorId}
                              >
                                {item.doctorName}
                              </MenuItem>
                            )
                          )}
                      </Select>
                      <Button
                        size="small"
                        onClick={() => handleUpdateReport(item.id)}
                        sx={{
                          textTransform: "none",
                          fontSize: "18px",
                          "&:hover": {
                            backgroundColor: "#fff",
                          },
                          "&:active": {
                            backgroundColor: "#fff", // clicked/active state
                          },
                        }}
                      >
                        Done
                      </Button>
                    </Box>
                  ) : (
                    <Box
                      sx={{
                        display: "flex",
                        p: "15px",
                        pb: "10px",
                        pl: "10px",
                        flexDirection: "column",
                      }}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          mb: "3px",
                          justifyContent: "space-between",
                        }}
                      >
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: "10px",
                          }}
                        >
                          <User size={17} color="#4B5563" />
                          {item?.reportStatus?.length > 0 ? (
                            <>
                              <Avatar
                                sx={{ width: 23, height: 23, fontSize: "15px" }}
                              >
                                {" "}
                                {item?.reportStatus[0]?.doctor?.name
                                  ?.split("")[0]
                                  .toUpperCase()}
                              </Avatar>
                              <Box
                                sx={{
                                  display: "flex",
                                  flexDirection: "column",

                                  justifyContent: "center",
                                  gap: "10px",
                                }}
                              >
                                <Typography
                                  sx={{
                                    fontSize: "17px",
                                    fontWeight: 450,
                                    color: "black",
                                  }}
                                >
                                  {item?.reportStatus[0]?.doctor?.name}
                                </Typography>
                              </Box>
                              <Box
                                sx={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "5px",
                                }}
                              >
                                <StatusChip status={item.status} />
                              </Box>
                            </>
                          ) : (
                            <Typography
                              sx={{
                                fontSize: "16px",
                                fontWeight: 450,
                                color: "#4B5563",
                              }}
                            >
                              No doctors assigned
                            </Typography>
                          )}
                        </Box>

                        <Button
                          size="small"
                          onClick={() => {
                            setEditing(true);
                            setSelectedReportId(item.id);
                            setSelectedDoctorId(null);
                          }}
                          sx={{
                            textTransform: "none",
                            fontSize: "18px",
                            "&:hover": {
                              backgroundColor: "#fff",
                            },
                            "&:active": {
                              backgroundColor: "#fff", // clicked/active state
                            },
                          }}
                        >
                          Add doctor
                        </Button>
                      </Box>
                      <Box>
                        <Button
                          size="small"
                          onClick={() => {
                            setModalOpen(true);
                            setPreviousAssignedDoctors(item.reportStatus);
                          }}
                          sx={{
                            textTransform: "none",
                            fontSize: "18px",
                            "&:hover": {
                              backgroundColor: "#fff",
                            },
                            "&:active": {
                              backgroundColor: "#fff", // clicked/active state
                            },
                          }}
                          disabled={item.reportStatus.length - 1 <= 0}
                        >
                          {/* {` View previously assigned doctors (${
                            item.reportStatus.length > 0
                              ? item.reportStatus.length - 1
                              : 0
                          })`} */}
                          {` View previously assigned doctors (${
                            item.reportStatus.length > 0
                              ? item.reportStatus.length - 1
                              : 0
                          })`}
                        </Button>
                      </Box>
                    </Box>
                  )}
                </Box>
              ))}
            <AssignedDoctorsModal
              open={modalOpen}
              onClose={() => setModalOpen(false)}
              doctors={previouslyAssignedDoctors.slice(1)}
            />
          </Box>
        </Box>
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            width: "1000px",
            backgroundColor: "#ffffff",
            borderRadius: "8px",
            boxShadow: "0px 3px 8px rgba(0, 0, 0, 0.08)",
            p: "25px",
            gap: "9px",
          }}
        >
          <Typography sx={{ fontSize: "20px", fontWeight: 600, mb: "12px" }}>
            Sharing Instructions
          </Typography>

          <Box sx={{ display: "flex", flexDirection: "column", gap: "4px" }}>
            {sharingInstruction.map((item) => (
              <>
                <Typography sx={{ fontSize: "18px", fontWeight: 600 }}>
                  {item.title}
                </Typography>
                <Typography
                  sx={{
                    fontSize: "15px",
                    fontWeight: 500,
                    mb: "10px",
                    color: "#4B5563",
                  }}
                >
                  {item.description}
                </Typography>
              </>
            ))}
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                p: "15px",
                border: "2px solid #DBE9FE",
                borderRadius: "8px",
                gap: "5px",
                backgroundColor: "#EEF6FF",
              }}
            >
              <Typography
                sx={{ fontSize: "18px", fontWeight: 550, color: "#1D40AF" }}
              >
                Privacy Notice
              </Typography>
              <Typography
                sx={{ fontSize: "15px", fontWeight: 500, color: "#1C4ED8" }}
              >
                All your medical reports are encrypted and securely stored. Only
                your assigned doctors can access them.
              </Typography>
            </Box>
          </Box>
        </Box>
      </Box>
    </>
  );
};
