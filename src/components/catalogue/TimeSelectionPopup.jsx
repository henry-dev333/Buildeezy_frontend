import React, { useState } from "react";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Typography,
    IconButton,
    MenuItem,
    Select,
    FormControl,
    InputLabel,
    Box,
    Backdrop,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { t } from "i18next";

const TimeSelectionPopup = ({ open, onClose, onBack, onContinue }) => {
    const [selectedTime, setSelectedTime] = useState("");

    return (
        <Dialog
            open={open}
            onClose={onClose}
            PaperProps={{
                sx: {
                    borderRadius: "16px",
                    p: 3,
                    width: "100%",
                    maxWidth: 500,
                },
            }}
            BackdropComponent={Backdrop}
            BackdropProps={{
                sx: {
                    backdropFilter: "blur(6px)",
                    backgroundColor: "rgba(0, 0, 0, 0.7)",
                },
            }}
        >
            <DialogTitle sx={{ p: 0, mb: 2 }}>
                <Box display="flex" justifyContent="flex-end" alignItems="center">
                    <IconButton onClick={onClose}>
                        <CloseIcon />
                    </IconButton>
                </Box>
                <Typography variant="h3" fontWeight="semibold">
                    {t("catalogue.time_select_popup_title")}
                </Typography>
            </DialogTitle>

            <Box sx={{ my: 2 }}>
                <FormControl fullWidth variant="outlined">
                    <InputLabel id="time-select-label">{t("catalogue.time_select_input_placeholder")}</InputLabel>
                    <Select
                        labelId="time-select-label"
                        value={selectedTime}
                        onChange={(e) => setSelectedTime(e.target.value)}
                        label={t("catalogue.time_select_input_placeholder")}
                    >
                        <MenuItem value="1_day">1 Day</MenuItem>
                        <MenuItem value="1_week">1 Week</MenuItem>
                        <MenuItem value="1_month">1 Month</MenuItem>
                    </Select>
                </FormControl>
            </Box>

            <Box sx={{
                display: "flex",
                flexDirection: { xs: "column-reverse", sm: "row" },
                justifyContent: "center",
                alignItems: "center",
                gap: "15px",
                mt: "25px"
            }}>
                <Button
                    onClick={onBack}
                    variant="outlined"
                    fullWidth
                >
                    {t("catalogue.back")}
                </Button>
                <Button
                    onClick={() => onContinue(selectedTime)}
                    variant="contained"
                    fullWidth
                >
                    {t("catalogue.yes_continue")}
                </Button>

            </Box>
        </Dialog>
    );
};

export default TimeSelectionPopup;
