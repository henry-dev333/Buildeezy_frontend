import { Dialog, DialogContent, DialogTitle, IconButton, Box, Typography } from "@mui/material";
import { X, Mail, Smartphone, MessageSquare } from "lucide-react";

const MessagePreviewModal = ({
    open,
    onClose,
    subject,
    description,
    channelType,
    uploadedFile,
}) => {
    const getChannelIcon = () => {
        switch (channelType) {
            case "email":
                return <Mail size={24} />;
            case "in_app":
                return <Smartphone size={24} />;
            case "wa_sms":
                return <MessageSquare size={24} />;
            default:
                return <Mail size={24} />;
        }
    };

    const getChannelName = () => {
        switch (channelType) {
            case "email":
                return "Email";
            case "in_app":
                return "In-App Notification";
            case "wa_sms":
                return "WhatsApp/SMS";
            default:
                return "Message";
        }
    };

    const renderEmailPreview = () => (
        <Box
            sx={{
                border: "1px solid #e0e0e0",
                borderRadius: 2,
                overflow: "hidden",
                backgroundColor: "#fff",
            }}
        >
            <Box sx={{ backgroundColor: "#f5f5f5", p: 2, borderBottom: "1px solid #e0e0e0" }}>
                <Typography variant="caption" sx={{ color: "#666", display: "block", mb: 0.5 }}>
                    From: admin@buildeezy.com
                </Typography>
                <Typography variant="subtitle1" sx={{ fontWeight: 600, color: "#333" }}>
                    {subject || "No Subject"}
                </Typography>
            </Box>
            <Box sx={{ p: 3 }}>
                <Typography
                    variant="body1"
                    sx={{
                        color: "#333",
                        whiteSpace: "pre-wrap",
                        lineHeight: 1.6,
                        mb: uploadedFile ? 2 : 0,
                    }}
                >
                    {description || "No content"}
                </Typography>
                {uploadedFile && (
                    <Box
                        sx={{
                            mt: 2,
                            p: 2,
                            border: "1px solid #e0e0e0",
                            borderRadius: 1,
                            backgroundColor: "#fafafa",
                        }}
                    >
                        <Typography variant="caption" sx={{ color: "#666" }}>
                            Attachment: {uploadedFile.name}
                        </Typography>
                        {uploadedFile.type.startsWith("image/") && (
                            <Box
                                component="img"
                                src={URL.createObjectURL(uploadedFile)}
                                alt="preview"
                                sx={{
                                    mt: 1,
                                    maxWidth: "100%",
                                    maxHeight: 200,
                                    borderRadius: 1,
                                }}
                            />
                        )}
                    </Box>
                )}
            </Box>
        </Box>
    );

    const renderInAppPreview = () => (
        <Box
            sx={{
                maxWidth: 400,
                mx: "auto",
                border: "1px solid #e0e0e0",
                borderRadius: 2,
                overflow: "hidden",
                backgroundColor: "#fff",
                boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
            }}
        >
            <Box
                sx={{
                    p: 2,
                    display: "flex",
                    gap: 2,
                    borderBottom: "1px solid #e0e0e0",
                }}
            >
                <Box
                    sx={{
                        width: 48,
                        height: 48,
                        borderRadius: "50%",
                        backgroundColor: "#709A1C",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                    }}
                >
                    <Smartphone size={24} color="#fff" />
                </Box>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography
                        variant="subtitle2"
                        sx={{ fontWeight: 600, color: "#333", mb: 0.5 }}
                    >
                        {subject || "Notification"}
                    </Typography>
                    <Typography
                        variant="body2"
                        sx={{
                            color: "#666",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            display: "-webkit-box",
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: "vertical",
                        }}
                    >
                        {description || "No content"}
                    </Typography>
                </Box>
            </Box>
            {uploadedFile && uploadedFile.type.startsWith("image/") && (
                <Box
                    component="img"
                    src={URL.createObjectURL(uploadedFile)}
                    alt="preview"
                    sx={{
                        width: "100%",
                        maxHeight: 200,
                        objectFit: "cover",
                    }}
                />
            )}
        </Box>
    );

    const renderWaSmsPreview = () => (
        <Box
            sx={{
                maxWidth: 400,
                mx: "auto",
            }}
        >
            <Box
                sx={{
                    backgroundColor: "#e5ddd5",
                    p: 2,
                    borderRadius: 2,
                    minHeight: 300,
                }}
            >
                <Box
                    sx={{
                        backgroundColor: "#fff",
                        borderRadius: "8px 8px 8px 0",
                        p: 1.5,
                        boxShadow: "0 1px 2px rgba(0,0,0,0.1)",
                        maxWidth: "85%",
                    }}
                >
                    {subject && (
                        <Typography
                            variant="subtitle2"
                            sx={{ fontWeight: 600, color: "#333", mb: 1 }}
                        >
                            {subject}
                        </Typography>
                    )}
                    <Typography
                        variant="body2"
                        sx={{
                            color: "#333",
                            whiteSpace: "pre-wrap",
                            wordBreak: "break-word",
                        }}
                    >
                        {description || "No content"}
                    </Typography>
                    {uploadedFile && uploadedFile.type.startsWith("image/") && (
                        <Box
                            component="img"
                            src={URL.createObjectURL(uploadedFile)}
                            alt="preview"
                            sx={{
                                mt: 1,
                                maxWidth: "100%",
                                borderRadius: 1,
                            }}
                        />
                    )}
                    <Typography
                        variant="caption"
                        sx={{
                            color: "#999",
                            display: "block",
                            textAlign: "right",
                            mt: 0.5,
                        }}
                    >
                        {new Date().toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                        })}
                    </Typography>
                </Box>
            </Box>
        </Box>
    );

    const renderPreview = () => {
        switch (channelType) {
            case "email":
                return renderEmailPreview();
            case "in_app":
                return renderInAppPreview();
            case "wa_sms":
                return renderWaSmsPreview();
            default:
                return (
                    <Typography sx={{ textAlign: "center", color: "#666" }}>
                        Please select a channel type to preview
                    </Typography>
                );
        }
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="md"
            fullWidth
            PaperProps={{
                sx: {
                    borderRadius: 2,
                    minHeight: 400,
                },
            }}
        >
            <DialogTitle
                sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    pb: 2,
                    borderBottom: "1px solid #e0e0e0",
                }}
            >
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    {getChannelIcon()}
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                        {getChannelName()} Preview
                    </Typography>
                </Box>
                <IconButton onClick={onClose} size="small">
                    <X size={20} />
                </IconButton>
            </DialogTitle>

            <DialogContent sx={{ pt: 3, pb: 3 }}>
                {renderPreview()}
            </DialogContent>
        </Dialog>
    );
};

export default MessagePreviewModal;