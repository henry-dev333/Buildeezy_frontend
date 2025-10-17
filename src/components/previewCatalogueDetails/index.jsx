import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import {
  Box,
  Button,
  Dialog,
  DialogContent,
  useTheme,
  useMediaQuery,
  Typography,
  Divider,
} from "@mui/material";
import { ArrowBackIos, Visibility } from "@mui/icons-material";
import MuiDialog from "../common/MuiDialog";
import ViewCatalogueSkeleton from "../skeleton/QuestionSkeleton";

const IMAGE_URL = import.meta.env.VITE_IMAGE_BASE_URL;

/**
 * PreviewCatalogueDetails
 * Props:
 * - open: boolean
 * - onClose: fn
 * - onEdit: fn
 * - onSubmit: fn -> should call the existing submit flow
 * - catalogueData: object with key/value pairs to display (optional)
 */
function PreviewCatalogueDetails({
  open,
  onClose,
  onEdit,
  onSubmit,
  catalogueData = {},
  postCatalogueData = [],
  renderInline = false,
}) {
  const { t } = useTranslation();
  const { loading } = useSelector((state) => state.config);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  console.log("Rendering PreviewCatalogueDetails with catalogueData:", catalogueData);
  console.log("Rendering PreviewCatalogueDetails with postCatalogueData:", postCatalogueData);
  const [openSubmitDialog, setOpenSubmitDialog] = useState(false);

  function onSubmitDialogClose() {
    setOpenSubmitDialog(false);
  }

  function onSubmitDialog() {
    setOpenSubmitDialog(true);
  }

  function onConfirmSubmit() {
    setOpenSubmitDialog(false);
    onSubmit?.();
  }

  const content = (
    <Box sx={{ width: "100%" }}  >
      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2 }}>
        <Button
          variant="text"
          onClick={onEdit}
          startIcon={<ArrowBackIos sx={{ fontSize: isMobile ? 12 : 16 }} />}
        >
          {t("profile.preview.back_to_edit")}
        </Button>

        <Button
          variant="contained"
          startIcon={<Visibility sx={{ fontSize: isMobile ? 12 : 16 }} />}
          disableRipple
          sx={{ boxShadow: "none", cursor: "default", pointerEvents: "none" }}
        >
          {t("common.preview_mode")}
        </Button>
      </Box>

      <Divider sx={{ mb: 2 }} />

      <Box sx={{ mb: 3 }}>
        {(!postCatalogueData || postCatalogueData.length === 0) && Object.keys(catalogueData).length === 0 ? (
          <Typography variant="body1">{t("catalogue.no_preview_data")}</Typography>
        ) : (
          // Prefer detailed postCatalogueData (so we can access labels, types)
          (postCatalogueData && postCatalogueData.length ? postCatalogueData : Object.keys(catalogueData).map((k) => ({ id: k, label: k, value: catalogueData[k] }))).map((field) => {
            const key = field.id || field.key;
            const label = field.label || field.title || key;
            let value = field.value !== undefined ? field.value : catalogueData[key];

            // If this field has options (select fields), map stored id(s) to the option label(s)
            let displayValue = value;
            try {
              if (field && Array.isArray(field.options) && field.options.length) {
                if (Array.isArray(value)) {
                  displayValue = value
                    .map((v) => {
                      const found = field.options.find((opt) => String(opt.id) === String(v) || String(opt.value) === String(v));
                      return found ? found.label : v;
                    })
                    .filter((v) => v !== undefined && v !== null);
                } else if (value !== undefined && value !== null && value !== "") {
                  const found = field.options.find((opt) => String(opt.id) === String(value) || String(opt.value) === String(value));
                  if (found) displayValue = found.label;
                }
              }
            } catch (err) {
              // if anything goes wrong, fall back to raw value
              displayValue = value;
            }

            // Skip empty values
            if (
              value === undefined ||
              value === null ||
              (typeof value === "string" && value.trim() === "") ||
              (Array.isArray(value) && value.length === 0)
            ) {
              return null;
            }

            // render upload fields as images when possible
            const isArray = Array.isArray(value);

            return (
              <Box key={key} sx={{ mb: 1 }}>
                <Typography variant="subtitle2" sx={{ color: "text.secondary" }}>
                  {label}
                </Typography>

                {field.type === "upload" || (field.fileTypes || []).length ? (
                  <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mt: 0.5 }}>
                    {(Array.isArray(displayValue) ? displayValue : [displayValue]).map((v, i) => {
                      // support objects like { key, url }
                      let src = null;
                      if (v && typeof v === "object") {
                        src = v.url || (v.key ? `${IMAGE_URL}${v.key}` : null);
                      } else if (typeof v === "string") {
                        src = v.includes("https:") ? v : `${IMAGE_URL}${v}`;
                      }

                      const isImage = typeof src === "string" && src.match(/\.(jpeg|jpg|png|gif|webp|bmp)(\?|$)/i);
                      return (
                        <Box key={i} sx={{ width: 120, height: 90, borderRadius: 1, overflow: "hidden", border: "1px solid #e0e0e0" }}>
                          {isImage && src ? (
                            // image thumbnail
                            // eslint-disable-next-line jsx-a11y/img-redundant-alt
                            <img src={src} alt={`image-${i}`} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                          ) : (
                            // non-image file or missing src - show a fallback label
                            <Box sx={{ p: 1, fontSize: 12 }}>{typeof v === "object" ? (v.name || v.key || v.url) : String(v)}</Box>
                          )}
                        </Box>
                      );
                    })}
                  </Box>
                ) : (
                  <Typography variant="body1" sx={{ mt: 0.5 }}>{Array.isArray(displayValue) ? displayValue.join(", ") : String(displayValue)}</Typography>
                )}
              </Box>
            );
          })
        )}
      </Box>

      <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1 }}>
        <Button variant="text" onClick={onClose}>
          {t("cancel")}
        </Button>
        <Button variant="contained" onClick={onSubmitDialog}>
          {t("common.submit")}
        </Button>
      </Box>
    </Box>
  );

  // Render as inline content (page) when requested
  // Render as inline content (page) when requested
  if (renderInline) {
    if (loading) return <ViewCatalogueSkeleton />;
    return (
      <>
       
        <div style={{marginTop:"20px"}}>
          {content}
        </div>
        <MuiDialog
          title={t("catalogue.submit_catalogue")}
          open={openSubmitDialog}
          handleClose={onSubmitDialogClose}
          handleSuccess={onConfirmSubmit}
          yesLabel={t("submit")}
          noLabel={t("cancel")}
        />
      </>
    );
  }

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogContent>{loading ? <ViewCatalogueSkeleton /> : content}</DialogContent>
      <MuiDialog
        title={t("catalogue.submit_catalogue")}
        open={openSubmitDialog}
        handleClose={onSubmitDialogClose}
        handleSuccess={onConfirmSubmit}
        yesLabel={t("submit")}
        noLabel={t("cancel")}
      />
    </Dialog>
  );
}

export default PreviewCatalogueDetails;
