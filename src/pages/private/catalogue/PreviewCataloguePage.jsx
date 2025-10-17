import React from "react";
import { Box, useTheme, useMediaQuery, Typography } from "@mui/material";
import { useSelector, useDispatch } from "react-redux";
import PreviewCatalogueDetails from "../../../components/previewCatalogueDetails";
import { useNavigate } from "react-router-dom";
import { FIELD_TYPES } from "../../../utils/constants/login";
import { useTranslation } from "react-i18next";
import { postAdUrl } from "../../../apis/apiEndPoints";
import { setCatalogueResponse, /* setPostCatalogueData, */ } from "../../../redux/catalogueSlice";
import { setAlert, setLoading } from "../../../redux/configSlice";
import { ALERT_TYPE } from "../../../utils/constants/config";
import { cloneDeep, isArray } from "lodash";

function PreviewCataloguePage() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("lg"));
  const dispatch = useDispatch();
  const { postCatalogueData } = useSelector((state) => state.catalogue);
  const navigate = useNavigate();

  const processUrl = (url) => {
    if (typeof url === "string" && url.includes("https:")) {
      return url.split("/").slice(-2).join("/");
    }
    return url;
  };

  function mapCatalogueObject() {
    const mapped = postCatalogueData.map((item) => {
      let value = item.value;

      if (item.type === FIELD_TYPES.upload) {
        // normalize upload values: support [{url,key,...}] or strings
        if (isArray(value)) {
          value = value.map((v) => {
            if (v && typeof v === "object") {
              // prefer url, then key
              const src = v.url || v.key || v;
              return typeof src === "string" ? processUrl(src) : src;
            }
            return processUrl(v);
          });
        } else if (value && typeof value === "object") {
          const src = value.url || value.key || value;
          value = typeof src === "string" ? processUrl(src) : src;
        } else {
          value = processUrl(value);
        }
      }

      if (item.id === "productTitle") {
        if (Array.isArray(item.options) && item.value !== undefined && item.value !== null && item.value !== "") {
          const found = item.options.find((opt) => opt.id === item.value);
          if (found) value = found.label;
        }
      }

      return { [item.id]: value };
    });

    return Object.assign({}, ...mapped);
  }

  const { t } = useTranslation();

  async function postCatalogueItem(data) {
    try {
      dispatch(setLoading(true));
      // debug log
      // eslint-disable-next-line no-console
      console.log("Preview submit payload:", data);
      const payload = {
        data: {
          type: "create_catalogue",
          ...data,
        },
      };

      const response = await postAdUrl(payload);
      dispatch(setCatalogueResponse(response?.data?.data));

      dispatch(
        setAlert({
          show: true,
          type: ALERT_TYPE.success,
          message: t("ad.ad_saved_successfully"),
        })
      );

      // do not navigate away - mimic AddCatalogue behavior (just show success)
    } catch (error) {
      dispatch(
        setAlert({
          show: true,
          type: ALERT_TYPE.error,
          message: error.message,
        })
      );
    } finally {
      dispatch(setLoading(false));
    }
  }

  // We will render the preview component but as a page - pass props accordingly
  return (
    <Box sx={{ width: { xs: "100%", lg: "70%" }, mx: "auto", mt: 4 }}>
      <Typography variant="h2" sx={{ mb: 2 }}>
        Preview catalogue
      </Typography>
      <PreviewCatalogueDetails
        renderInline={true}
        open={true}
        onClose={() => navigate(-1)}
        onEdit={() => navigate(-1)}
        onSubmit={() => {
          const data = mapCatalogueObject();
          postCatalogueItem(data);
        }}
        catalogueData={{}}
        postCatalogueData={postCatalogueData}
      />
    </Box>
  );
}

export default PreviewCataloguePage;
