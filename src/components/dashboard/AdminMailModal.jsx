import { useState } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
  useTheme,
} from "@mui/material";
import { X, Eye } from "lucide-react";
import { FileUpload, FormField } from "./AdminSharedComponent";
import MessagePreviewModal from "./MessagePreviewModal";

const AdminMailModal = ({
  open,
  onClose,
  onSubmit,
  initialValues = {},
  isSubmitting = false,
}) => {
  const theme = useTheme();
  const mode = theme.palette.mode;

  const [formState, setFormState] = useState({
    mailSubject: initialValues.mailSubject || "",
    audienceType: initialValues.audienceType || "",
    channelType: initialValues.channelType || [],
    description: initialValues.description || "",
    uploadedFile: initialValues.uploadedFile || null,
  });

  const [previewOpen, setPreviewOpen] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormState((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormState((prev) => ({ ...prev, uploadedFile: file }));
    }
  };

  const handleSubmit = () => {
    const formData = new FormData();
    formData.append("subject", formState.mailSubject);
    formData.append("audience_type", formState.audienceType);
    formData.append("channel_type", formState.channelType);
    formData.append("description", formState.description);

    if (formState.uploadedFile) {
      formData.append("uploaded_files", formState.uploadedFile);
    }

    onSubmit(formData);
  };

  const handlePreview = () => {
    setPreviewOpen(true);
  };

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        fullWidth
        maxWidth="md"
        PaperProps={{ sx: { borderRadius: 2, minHeight: 500 } }}
      >
        <DialogTitle
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            pb: 2,
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            Create Mail
          </Typography>
          <IconButton onClick={onClose} size="small">
            <X size={20} />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ pt: 3 }}>
          <Stack spacing={3}>
            <FormField
              label="Mail Subject"
              required
              input={
                <TextField
                  fullWidth
                  name="mailSubject"
                  placeholder="Input mail subject"
                  value={formState.mailSubject}
                  onChange={handleChange}
                  variant="outlined"
                  size="medium"
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 1,
                      backgroundColor: mode === "dark" ? "#333" : "#fff",
                    },
                  }}
                />
              }
            />

            <FormField
              label="Audience Type"
              required
              input={
                <FormControl fullWidth>
                  <Select
                    name="audienceType"
                    value={formState.audienceType}
                    onChange={handleChange}
                    displayEmpty
                    variant="outlined"
                    size="medium"
                    sx={{
                      borderRadius: 1,
                      backgroundColor: mode === "dark" ? "#333" : "#fff",
                    }}
                  >
                    <MenuItem value="" disabled>
                      <span style={{ color: theme.palette.text.secondary }}>
                        Choose option
                      </span>
                    </MenuItem>
                    <MenuItem value="all">All</MenuItem>
                    <MenuItem value="client">Client</MenuItem>
                    <MenuItem value="contractor">Contractor</MenuItem>
                    <MenuItem value="specialist">Specialist</MenuItem>
                    <MenuItem value="vendor">Vendor</MenuItem>
                  </Select>
                </FormControl>
              }
            />

            <FormField
              label="Channel Type"
              required
              input={
                <FormControl fullWidth>
                  <Select
                    multiple
                    name="channelType"
                    value={formState.channelType}
                    onChange={(e) => {
                      const { value } = e.target;
                      setFormState((prev) => ({
                        ...prev,
                        channelType: typeof value === "string" ? value.split(",") : value,
                      }));
                    }}
                    displayEmpty
                    variant="outlined"
                    size="medium"
                    renderValue={(selected) => {
                      if (selected.length === 0) {
                        return (
                          <span style={{ color: theme.palette.text.secondary }}>
                            Choose option
                          </span>
                        );
                      }
                      return selected.join(", ");
                    }}
                    sx={{
                      borderRadius: 1,
                      backgroundColor: mode === "dark" ? "#333" : "#fff",
                    }}
                  >
                    <MenuItem value="email">Email</MenuItem>
                    <MenuItem value="in_app">In-App</MenuItem>
                    <MenuItem value="wa_sms">WhatsApp/SMS</MenuItem>
                  </Select>
                </FormControl>
              }
            />

            <Box>
              <Typography
                variant="body2"
                sx={{
                  mb: 1,
                  fontWeight: 500,
                  color: theme.palette.text.primary,
                }}
              >
                Add Description <span style={{ color: "#d32f2f" }}>*</span>
              </Typography>
              <Box
                component="textarea"
                name="description"
                value={formState.description}
                onChange={handleChange}
                placeholder="Add description here"
                rows={4}
                sx={{
                  width: "100%",
                  padding: "12px",
                  fontSize: "1rem",
                  borderRadius: "4px",
                  fontFamily: "inherit",
                  backgroundColor: mode === "dark" ? "#333" : "#fff",
                  color: mode === "dark" ? "#fff" : "#000",
                  border: "1px solid",
                  borderColor: mode === "dark" ? "#555" : "#c4c4c4",
                  "&:focus": {
                    outline: "none",
                    borderColor: "#709A1C",
                  },
                }}
              />
            </Box>

            <FormField
              label="Upload File"
              input={
                <FileUpload
                  file={formState.uploadedFile}
                  onFileChange={handleFileUpload}
                  accept="image/*,.svg,.png,.jpg,.jpeg,.gif"
                  id="mail-file-upload"
                />
              }
            />
          </Stack>
        </DialogContent>

        <DialogActions sx={{ justifyContent: "space-between", px: 3, pb: 2 }}>
          <Button
            onClick={handlePreview}
            variant="outlined"
            startIcon={<Eye size={18} />}
            sx={{
              borderColor: "#709A1C",
              color: "#709A1C",
              fontWeight: 500,
              borderRadius: 1,
              "&:hover": {
                borderColor: "#5a7d16",
                backgroundColor: "rgba(112, 154, 28, 0.04)",
              },
            }}
          >
            Preview
          </Button>
          <Box sx={{ display: "flex", gap: 1 }}>
            <Button
              onClick={onClose}
              variant="outlined"
              sx={{
                borderColor: "#d0d0d0",
                color: theme.palette.text.secondary,
                fontWeight: 500,
                borderRadius: 1,
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              variant="contained"
              disabled={isSubmitting}
              sx={{
                backgroundColor: "#709A1C",
                fontWeight: 500,
                borderRadius: 1,
                "&:hover": { backgroundColor: "#5a7d16" },
              }}
            >
              {isSubmitting ? "Submitting..." : "Submit"}
            </Button>
          </Box>
        </DialogActions>
      </Dialog>

      <MessagePreviewModal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        subject={formState.mailSubject}
        description={formState.description}
        channelType={formState.channelType}
        uploadedFile={formState.uploadedFile}
      />
    </>
  );
};

export default AdminMailModal;
