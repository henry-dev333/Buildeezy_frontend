import {
  Autocomplete,
  Box,
  Divider,
  Grid,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import MuiTypography from "../common/MuiTypography";
import FormFields from "../common/FormFields";
import SubmitButton from "../common/SubmitButton";
import { FIELD_TYPES } from "../../utils/constants/login";
import { useTranslation } from "react-i18next";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { setAlert } from "../../redux/configSlice";
import { DateTimePicker, LocalizationProvider } from "@mui/x-date-pickers";
import moment from "moment-timezone";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { FixedSizeList } from "react-window";
import dayjs from "dayjs";

function DesktopSetUpWebinarAdmin({
  isEdit,
  webinarField,
  onValueChange,
  onDateValueChange,
  onSave,
  setDuration,
  setParticipants,
  duration,
  participants,
  handleStartCall,
  webinars,
}) {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const dispatch = useDispatch();

  const [focusedIndex, setFocusedIndex] = useState(null);
  const [dateTime, setDateTime] = useState(null);
  const [timezone, setTimezone] = useState("UTC");

  // --- Initialize date/time from webinarField ---
  React.useEffect(() => {
    if (!Array.isArray(webinarField) || webinarField.length === 0) return;

    const dateField = webinarField.find((f) => f?.type === FIELD_TYPES.dates);
    if (!dateField) return;

    const storedValue =
      dateField?.child?.data?.[3]?.value ?? dateField?.value ?? null;

    const storedTimezone =
      dateField?.child?.data?.[4]?.value ??
      dateField?.timeZone ??
      dateField?.value?.timezone ??
      dateField?.value?.timeZone;

    if (storedValue) {
      if (typeof storedValue === "object" && storedValue.utcDateTime) {
        const dt = dayjs(storedValue.utcDateTime);
        if (dt.isValid()) {
          setDateTime(dt);
        }
        if (storedValue.timezone) setTimezone(storedValue.timezone);
        else if (storedTimezone) setTimezone(storedTimezone);
      } else {
        const dt = dayjs(storedValue);
        if (dt.isValid()) {
          setDateTime(dt);
        }
        if (storedTimezone) setTimezone(storedTimezone);
      }
    } else if (storedTimezone) {
      setTimezone(storedTimezone);
    }
  }, [webinarField]);
  // --- end initialization ---

  const handleSave = () => {
    const missingField = webinarField?.find(
      (field) =>
        field?.validation?.required &&
        (!field.value ||
          (Array.isArray(field.value) && field.value.length === 0) ||
          (typeof field.value === "string" && field.value.trim() === ""))
    );

    if (missingField) {
      dispatch(
        setAlert({
          show: true,
          type: "error",
          message: `Please fill the required field: ${missingField.label || missingField.title
            }`,
        })
      );
      return;
    }

    // const p = Number(participants) || 0;
    // const d = Number(duration) || 0;
    // if (p <= 0 || d <= 0) {
    //   dispatch(
    //     setAlert({
    //       show: true,
    //       type: "error",
    //       message: `Please provide both Number of Participants and Average Session Duration.`,
    //     })
    //   );
    //   return;
    // }

    console.log("asdfasdfas-----", webinarField)
    onSave?.(webinarField);
  };

  const ITEM_HEIGHT = 36;
  const MENU_HEIGHT = 300;

  function VirtualizedListboxComponent(props) {
    const { children, ...other } = props;
    const items = React.Children.toArray(children);

    return (
      <div {...other}>
        <FixedSizeList
          height={MENU_HEIGHT}
          itemCount={items.length}
          itemSize={ITEM_HEIGHT}
          width="100%"
        >
          {({ index, style }) => <div style={style}>{items[index]}</div>}
        </FixedSizeList>
      </div>
    );
  }

  const renderFormFields = (field) => {
    if (!field) return null;

    if (
      field.show &&
      !field.show({
        adType: webinarField.find((f) => f.id === "adType")?.value,
      })
    ) {
      return null;
    }

    return (
      <Box key={field.id} sx={{ mb: 4 }}>
        <Grid container spacing={2}>
          <Grid item xs={6}>
            <Stack direction={"row"} spacing={0.5} alignItems="flex-start">
              <MuiTypography variant="h5" sx={{ pt: 1 }}>
                {field?.label || field?.title}
              </MuiTypography>
              {field?.validation?.required && (
                <MuiTypography sx={{ color: "error.main", pt: 1 }}>
                  *
                </MuiTypography>
              )}
            </Stack>
          </Grid>

          <Grid item xs={6}>
            {field?.type !== FIELD_TYPES.dates &&
              field?.type !== FIELD_TYPES.timezone ? (
              <FormFields
                id={field?.id}
                placeholder={field?.placeholder}
                value={field?.value}
                options={field?.options}
                onValueChange={onValueChange}
                type={field?.type}
                multipleFiles={field?.multipleFiles}
                fileTypes={field?.fileTypes}
                showTitle={false}
                isAssets={field?.isAssets}
                isLogo={field?.isLogo}
              />
            ) : (
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                {field?.type === FIELD_TYPES.dates && (
                  <DateTimePicker
                    value={dateTime}
                    onAccept={(newValue) => {
                      if (!newValue || !newValue.isValid()) return;
                      setDateTime(newValue);
                      const utcDateTime = moment
                        .tz(newValue.format("YYYY-MM-DD HH:mm"), timezone)
                        .utc()
                        .format("YYYY-MM-DDTHH:mm:ss[Z]");
                      onDateValueChange(field.id, { utcDateTime, timezone }, 3);
                    }}
                    sx={{ width: "100%" }}
                    renderInput={(params) => <TextField {...params} />}
                  />
                )}

                {field?.type === FIELD_TYPES.timezone && (
                  <Autocomplete
                    disablePortal
                    value={field.value?.id || field.value || "UTC"}
                    options={field.options || ["UTC"]}
                    onChange={(e, newValue) =>
                      onValueChange(field.id, newValue?.id || newValue)
                    }
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label={t("webinar.time_zone")}
                        fullWidth
                        size="small"
                      />
                    )}
                  />
                )}
              </LocalizationProvider>
            )}
          </Grid>
        </Grid>
      </Box>
    );
  };

  return (
    <Box
      sx={{
        width: "100%",
        my: 4,
      }}
    >
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          pt: 3,
          pb: 3,
        }}
      >
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 2,
          }}
        >
          <Typography variant="h2">{t("webinar.create_call_id")}</Typography>
        </Box>
        {webinars.length > 0 && (
          <SubmitButton onClick={handleStartCall}>
            {t("webinar.start_live_call")}
          </SubmitButton>
        )}
      </Box>
      <Divider sx={{ mb: 4 }} />
      <Box sx={{ mt: 3, mb: 4 }}>
        {webinarField.map((field) => renderFormFields(field))}
      </Box>
      <Box
        sx={{ mt: 2, display: "flex", gap: 0.5, justifyContent: "flex-end" }}
      >
        <SubmitButton onClick={handleSave}>
          {isEdit ? t("common.next") : t("common.submit")}
        </SubmitButton>
      </Box>
    </Box>
  );
}

export default DesktopSetUpWebinarAdmin;
