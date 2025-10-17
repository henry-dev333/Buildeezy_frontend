import { Typography, Box } from "@mui/material";
import { Home2 } from "iconsax-react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";

const Breadcrumbs = ({ onBack, onHomeClick, catalogDataList }) => {
  const location = useLocation();
  const currentPath = location.pathname;
  const { t } = useTranslation();

  // read last selection saved by clicking cards (fallback when lists are empty)
  const getSavedSelection = () => {
    try {
      const raw = localStorage.getItem("catalogueLastSelection");
      const catRaw = localStorage.getItem("catalogueSelectedCategory");
      const typeRaw = localStorage.getItem("catalogueSelectedType");
      const subRaw = localStorage.getItem("catalogueSelectedSub");
      const legacy = raw ? JSON.parse(raw) : null;
      return {
        legacy,
        category: catRaw ? JSON.parse(catRaw) : null,
        type: typeRaw ? JSON.parse(typeRaw) : null,
        sub: subRaw ? JSON.parse(subRaw) : null,
      };
    } catch (e) {
      return null;
    }
  };
  const saved = getSavedSelection();

  // Utility function to remove trailing ID (e.g., `/1`)
  const normalizePath = (path) => path.replace(/\/\d+$/, "");

  const normalizedPath = normalizePath(currentPath);

  let selectedLevel = "none";

  if (normalizedPath === "/catalogue/type") {
    selectedLevel = "type";
  } else if (normalizedPath === "/catalogue/type/sub-catalogue") {
    selectedLevel = "subcatalogue";
  } else if (
    normalizedPath === '/catalogue/type/sub-catalogue/sigle-catalogue'
  ) {
    selectedLevel = "title";
  }


  // Fallback labels when catalog data is not available
  const categoryLabel =
    catalogDataList?.categoryName ||
    catalogDataList?.[0]?.category?.title ||
    catalogDataList?.[0]?.categoryName ||
    (saved?.category?.title || (saved?.legacy && (saved.legacy.level === "category" || saved.legacy.level === "type" || saved.legacy.level === "sub") ? saved.legacy.title : null)) ||
    t("catalogue.type") ||
    "Type";

  const typeLabel =
    catalogDataList?.[0]?.typeName ||
    catalogDataList?.typeName ||
    (saved?.type?.title || (saved?.legacy && (saved.legacy.level === "type" || saved.legacy.level === "sub") ? saved.legacy.title : null)) ||
    t("catalogue.subcatalogue") ||
    "Subcategory";

  const titleLabel =
    catalogDataList?.title ||
    (saved?.sub?.title || (saved?.legacy && saved.legacy.level === "sub" ? saved.legacy.title : null)) ||
    t("catalogue.detail") ||
    "Detail";

  return (
    <Box display="flex" alignItems="center" gap={1}>
      {/* Home Icon */}
      <Box
        onClick={onHomeClick}
        sx={{ cursor: "pointer", display: "flex", alignItems: "center" }}
      >
        <Home2 size="20" variant="Linear" color="#4B5563" />
      </Box>

      {/* Chevron separator */}
      <Typography color="gray">{">"}</Typography>

      {/* Catalogue (clickable) */}
      <Typography
        onClick={() => onBack("Catalogue")}
        sx={{
          fontSize: {
            xs: "12px",
            sm: "14px",
            md: "16px",
          },
          cursor: "pointer",
          fontWeight: 500,
          whiteSpace: "nowrap",
          color: "#4B5563",
        }}
      >
        {/* Catalogue */}
        {t("catalogue.catalogue")}
      </Typography>

      {/* Chevron separator */}
      <Typography color="gray">{">"}</Typography>

      {/* Current Page (e.g. Bedroom) */}
      <Box
        sx={{
          backgroundColor: selectedLevel !== "type" ? "transparent" : "#F3F4F6",
          padding: "4px 10px",
          borderRadius: "6px",
        }}
      >
        <Typography
          onClick={() => onBack("type")}
          sx={{
            fontSize: {
              xs: "12px",
              sm: "14px",
              md: "16px",
              cursor: "pointer",
            },
            fontWeight: selectedLevel !== "type" ? 500 : 600,
            color: selectedLevel !== "type" ? "#4B5563" : "#111827",
          }}
        >
          {categoryLabel}
        </Typography>
      </Box>

  {(catalogDataList?.[0]?.typeName || catalogDataList?.typeName || (saved && (saved.type || saved.legacy && (saved.legacy.level === "type" || saved.legacy.level === "sub")))) && (
        <>
          <Typography color="gray">{">"}</Typography>

          <Box
            sx={{
              backgroundColor:
                selectedLevel !== 'subcatalogue' ? "transparent" : "#F3F4F6",
              padding: "4px 10px",
              borderRadius: "6px",
            }}
          >
              <Typography
                onClick={() => onBack("subcatalogue")}
                sx={{
                  fontSize: {
                    xs: "12px",
                    sm: "14px",
                    md: "16px",
                    cursor: "pointer",
                  },
                  fontWeight: selectedLevel !== "subcatalogue" ? 500 : 600,
                  color:
                    selectedLevel !== "subcatalogue" ? "#4B5563" : "#111827",
                }}
              >
                {typeLabel}
              </Typography>
          </Box>
        </>
      )}
  {(catalogDataList?.title || (saved && (saved.sub || (saved.legacy && saved.legacy.level === "sub")))) && (
        <>
          <Typography color="gray">{">"}</Typography>

          <Box
            sx={{
              backgroundColor: selectedLevel !== "title" ? "transparent" : "#F3F4F6",
              padding: "4px 10px",
              borderRadius: "6px",
            }}
          >
              <Typography
                onClick={() => onBack("type")}
                sx={{
                  fontSize: {
                    xs: "12px",
                    sm: "14px",
                    md: "16px",
                    cursor: "pointer",
                  },
                  fontWeight: selectedLevel !== "title" ? 500 : 600,
                  color: selectedLevel !== "title" ? "#4B5563" : "#111827",
                }}
              >
                {titleLabel}
              </Typography>
          </Box>
        </>
      )}
    </Box>
  );
};

export default Breadcrumbs;
