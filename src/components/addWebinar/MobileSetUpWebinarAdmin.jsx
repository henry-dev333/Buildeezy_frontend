import React, { useState } from "react";
import dayjs from "dayjs";
import {
  Box,
  Typography,
  Slider,
  TextField,
  Paper,
  Divider,
  MenuItem,
} from "@mui/material";
import RoundButton from "../common/RoundButton";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider, DateTimePicker } from "@mui/x-date-pickers";
import PaginationCard from "../common/PaginationCard";
import MuiSnackbar from '../common/MuiSnackbar';
import { useDispatch } from 'react-redux';
import { setAlert } from '../../redux/configSlice';

function MobileSetUpWebinarAdmin({
  isEdit,
  webinarField = [],
  onValueChange,
  onDateValueChange,
  onSave,
  t,
}) {
  // Build the steps: each field + participants + duration
  const steps = [
    ...webinarField.map((field) => ({ type: "field", field }))
  ];

  // Type guards for steps
  function isFieldStep(step) {
    return step.type === "field" && typeof step.field === "object" && step.field;
  }
  function isSlidersStep(step) {
    return step.type === "sliders" && typeof step.label === "string";
  }

  const [step, setStep] = useState(0);
  const dispatch = useDispatch();

  // Validation and navigation with Global Snackbar
  const handleNext = () => {
    const current = steps[step];
    if (current.type === "field") {
      const field = current.field;
      if (field?.validation?.required && !field.value) {
        dispatch(setAlert({
          show: true,
          type: "warning",
          message: t ? t("webinar.required_field") : "Required field",
          subMessage: "",
        }));
        return;
      }
    }
    setStep(step + 1);
  };

  const handleSubmit = () => {
    const current = steps[step];
    if (current.type === "field") {
      const field = current.field;
      if (field?.validation?.required && !field.value) {
        dispatch(setAlert({
          show: true,
          type: "warning",
          message: t ? t("webinar.required_field") : "Required field",
          subMessage: "",
        }));
        return;
      }
    }
    onSave();
  };

  // Render the current step
  const renderCurrentStep = () => {
    const current = steps[step];
    if (current.type === "field") {
      const field = current.field;
      const label = t ? t(field.label || field.title) : (field.label || field.title);
      const placeholder = t ? t(field.placeholder || "") : (field.placeholder || "");
      if (field.type === "select" && Array.isArray(field.options)) {
        return (
          <Box sx={{ mb: 3 }}>
            <Typography variant="body1" sx={{ fontWeight: 500 }}>
              {label}
              {field?.validation?.required && <span style={{ color: "#d32f2f" }}>*</span>}
            </Typography>
            <TextField
              select
              fullWidth
              size="small"
              value={field.value || ""}
              onChange={(e) => onValueChange && onValueChange(field.id, e.target.value)}
              sx={{ mt: 1 }}
              placeholder={placeholder}
            >
              {field.options.map((opt) => (
                <MenuItem key={opt.id || opt.value} value={opt.id || opt.value}>
                  {t ? t(opt.label || opt.value) : (opt.label || opt.value)}
                </MenuItem>
              ))}
            </TextField>
          </Box>
        );
      }
      if (field.type === "dates") {
        // Initialize the value as null or valid dayjs
        let dateValue = null;
        if (field.value) {
          // If it's already dayjs, use it; if it's a string, convert it
          if (typeof field.value === "object" && field.value.isValid) {
            dateValue = field.value;
          } else if (typeof field.value === "string") {
            const dayjsObj = dayjs(field.value);
            dateValue = dayjsObj.isValid() ? dayjsObj : null;
          }
        }
        return (
          <Box sx={{ mb: 3 }}>
            <Typography variant="body1" sx={{ fontWeight: 500 }}>
              {label}
              {field?.validation?.required && <span style={{ color: "#d32f2f" }}>*</span>}
            </Typography>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DateTimePicker
                value={dateValue}
                onChange={(newValue) => onDateValueChange && onDateValueChange(field.id, newValue, 3)}
                renderInput={(params) => <TextField {...params} fullWidth size="small" sx={{ mt: 1 }} />}
              />
            </LocalizationProvider>
          </Box>
        );
      }
      if (field.type === "timezone" && Array.isArray(field.options)) {
        return (
          <Box sx={{ mb: 3 }}>
            <Typography variant="body1" sx={{ fontWeight: 500 }}>
              {label}
              {field?.validation?.required && <span style={{ color: "#d32f2f" }}>*</span>}
            </Typography>
            <TextField
              select
              fullWidth
              size="small"
              value={field.value || "UTC"}
              onChange={(e) => onValueChange && onValueChange(field.id, e.target.value)}
              sx={{ mt: 1 }}
              SelectProps={{
                native: false,
                MenuProps: { PaperProps: { style: { maxHeight: 300 } } },
              }}
              placeholder={placeholder}
            >
              {field.options.map((opt) => (
                <MenuItem key={opt.value || opt.id || opt} value={opt.value || opt.id || opt}>
                  {opt.label || opt.value || opt}
                </MenuItem>
              ))}
            </TextField>
          </Box>
        );
      }
      if (field.type === "multipleSelect" && Array.isArray(field.options)) {
        return (
          <Box sx={{ mb: 3 }}>
            <Typography variant="body1" sx={{ fontWeight: 500 }}>
              {label}
              {field?.validation?.required && <span style={{ color: "#d32f2f" }}>*</span>}
            </Typography>
            <TextField
              select
              fullWidth
              size="small"
              SelectProps={{ multiple: true }}
              value={field.value || []}
              onChange={(e) => onValueChange && onValueChange(field.id, e.target.value)}
              sx={{ mt: 1 }}
            >
              {field.options.map((opt) => (
                <MenuItem key={opt.id || opt.value} value={opt.id || opt.value}>
                  {t ? t(opt.label || opt.value) : (opt.label || opt.value)}
                </MenuItem>
              ))}
            </TextField>
          </Box>
        );
      }
      // Default text field
      return (
        <Box sx={{ mb: 3 }}>
          <Typography variant="body1" sx={{ fontWeight: 500 }}>
            {label}
            {field?.validation?.required && <span style={{ color: "#d32f2f" }}>*</span>}
          </Typography>
          <TextField
            fullWidth
            size="small"
            value={field.value || ""}
            placeholder={placeholder}
            onChange={(e) => onValueChange && onValueChange(field.id, e.target.value)}
            sx={{ mt: 1 }}
          />
        </Box>
      );
    }
    if (current.type === "sliders") {
      return (
        <Box sx={{ mt: 3, mb: 4 }}>
          {current.sliders.map((item, idx) => (
            <Box key={idx} sx={{ mb: idx === 0 ? 4 : 0 }}>
              <Typography variant="body1" sx={{ fontWeight: 500 }}>
                {item.label} <span style={{ color: "#d32f2f" }}>*</span>
              </Typography>
              <Box display="flex" alignItems="center" gap={2}>
                <Slider
                  value={item.value}
                  onChange={(e, val) => !isEdit && item.setValue(val)}
                  min={0}
                  max={item.max}
                  sx={{ color: "#719C40", flexGrow: 1 }}
                  disabled={isEdit}
                />
                <TextField
                  value={item.value === 0 ? "" : item.value}
                  onChange={(e) => {
                    if (isEdit) return;
                    const input = e.target.value;
                    // Allows empty for deleting and writing
                    if (input === "") {
                      item.setValue(0);
                      return;
                    }
                    // Only valid numbers
                    const newVal = Number(input);
                    if (!isNaN(newVal) && newVal >= 0 && newVal <= item.max) {
                      item.setValue(newVal);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "-" || e.key === "e") {
                      e.preventDefault();
                    }
                  }}
                  type="number"
                  inputProps={{ min: 0, max: item.max }}
                  size="small"
                  disabled={isEdit}
                  sx={{ width: 80 }}
                />
              </Box>
            </Box>
          ))}
        </Box>
      );
    }
    return null;
  };

  // Navigation buttons similar to MobileDesignTab
  const renderNavigation = () => (
    <Box
      sx={{
        mt: 2,
        mb: { xs: 4, sm: 2 },
        display: "flex",
        flexDirection: "row",
        justifyContent: "flex-end",
        alignItems: "center",
        gap: 1,
        width: "100%",
      }}
    >
      {/* Previous button */}
      {step > 0 && (
        <RoundButton
          variant="outlined"
          onClick={() => setStep(step - 1)}
          sx={{ minWidth: 120, fontWeight: 500, fontSize: 16, borderRadius: 2 }}
          disabled={step === 0}
        >
          {t ? t("common.previous", "Previous") : "Previous"}
        </RoundButton>
      )}
      {/* Next button in intermediate steps */}
      {step < steps.length - 1 && (
        <RoundButton
          color="primary"
          onClick={handleNext}
          disabled={step >= steps.length - 1}
          sx={{ minWidth: 120, fontWeight: 500, fontSize: 16, borderRadius: 2, ml: 1 }}
        >
          {t ? t("common.next") : "Next"}
        </RoundButton>
      )}
      {/* Submit button in the last step */}
      {step === steps.length - 1 && (
        <RoundButton
          color="primary"
          onClick={handleSubmit}
          sx={{ minWidth: 120, fontWeight: 500, fontSize: 16, borderRadius: 2, ml: 1 }}
        >
          {t ? t("common.submit") : "Submit"}
        </RoundButton>
      )}
    </Box>
  );

  return (
    <Box sx={{ width: "100%", my: 2 }}>
      <MuiSnackbar />
      <Typography variant="h5" sx={{ mb: 2 }}>
        {(() => {
          const current = steps[step];
          if (current?.type === "field" && Object.prototype.hasOwnProperty.call(current, 'field')) {
            const field = current.field;
            return t ? t(field.label || field.title) : (field.label || field.title);
          }
          if (current?.type === "sliders" && Object.prototype.hasOwnProperty.call(current, 'label')) {
            return current.label;
          }
          return "";
        })()}
      </Typography>
      <Divider sx={{ mb: 2 }} />
      {renderCurrentStep()}
      {renderNavigation()}
      <PaginationCard
        count={steps.length}
        page={step + 1}
        onPageChange={(newPage) => setStep(newPage - 1)}
        title={
          isSlidersStep(steps[step]) ? steps[step].label :
            isFieldStep(steps[step]) ? (t ? t(steps[step].field.label || steps[step].field.title) : (steps[step].field.label || steps[step].field.title)) :
              ""
        }
        subtitle={
          isSlidersStep(steps[step]) ? steps[step].subtitle :
            isFieldStep(steps[step]) ? (t ? t(steps[step].field.subtitle || "") : (steps[step].field.subtitle || "")) :
              ""
        }
        subtitleHtml={""}
      />
    </Box>
  );
}

export default MobileSetUpWebinarAdmin;
