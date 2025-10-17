import SearchIcon from "@mui/icons-material/Search";
import { useTranslation } from "react-i18next";
import { Box, Grid, Divider, Typography } from "@mui/material";
import Breadcrumbs from "./Breadcrumbs";
import { useNavigate } from "react-router-dom";
import { useMemo, useState } from "react";

const CatalogueTabsAndSearch = ({
  catalogTypeList,
  catalogSubList,
  catalogueDetails,
  categoryList,
  page,
  onSearch,
}) => {
 console.log("catalog type list in tabs", catalogTypeList);
 console.log("catalog sub list in tabs", catalogSubList);
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();
  const { t } = useTranslation();

  // control dropdown visibility
  const [showDropdown, setShowDropdown] = useState(false);

  const pathname = typeof location !== 'undefined' ? location.pathname : '';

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
  const savedSelection = getSavedSelection();
 
  function onBack(pageRoute) {
     console.log("pathname", pathname);
    console.log("page routes is ", pageRoute);
    // If we're on the top-level catalogue/type listing, go home
    // if (page === "/catalogue/type") {
    //   navigate("/catalogue");
    //   return;
    // }

    if (pageRoute === "Catalogue") {
      // clear everything when going home
      try {
        localStorage.removeItem("catalogueSelectedCategory");
        localStorage.removeItem("catalogueSelectedType");
        localStorage.removeItem("catalogueSelectedSub");
        localStorage.removeItem("catalogueLastSelection");
      } catch (e) {}
      navigate("/catalogue");
      return;
    }

    // First try to extract numeric ids from the current URL (preferred)
    const categoryMatch = pathname.match(/\/catalogue\/type\/(\d+)(?:\/|$)/);
    const subcatalogueMatch = pathname.match(/\/catalogue\/type\/sub-catalogue\/(\d+)(?:\/|$)/);
    console.log("category match", categoryMatch);
    if (pageRoute === "type") {
      if (categoryMatch && categoryMatch[1]) {
        // clear deeper-level selections (type + sub) when navigating to category list
        try {
          localStorage.removeItem("catalogueSelectedType");
          localStorage.removeItem("catalogueSelectedSub");
          const raw = localStorage.getItem("catalogueLastSelection");
          if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed?.level === "type" || parsed?.level === "sub") {
              localStorage.removeItem("catalogueLastSelection");
            }
          }
        } catch (e) {}
        navigate(`/catalogue/type/${categoryMatch[1]}`);
        return;
      }

      // fallback: try to derive from props
      const deriveCategoryId = () => {
        if (Array.isArray(categoryList) && categoryList.length > 0) return categoryList[0]?.id || categoryList[0]?._id;
        if (Array.isArray(catalogTypeList) && catalogTypeList.length > 0) return catalogTypeList[0]?.category?.id || catalogTypeList[0]?.categoryId;
        if (Array.isArray(catalogSubList) && catalogSubList.length > 0) return catalogSubList[0]?.category?.id || catalogSubList[0]?.categoryId;
        if (catalogueDetails) return catalogueDetails?.categoryId || catalogueDetails?.category?.id;
        return null;
      };

      let categoryId = deriveCategoryId();
      if (!categoryId) {
        if (savedSelection?.category?.id) categoryId = savedSelection.category.id;
        else if (savedSelection?.legacy?.level === 'category') categoryId = savedSelection.legacy.id;
      }
      console.log("derived category id", categoryId);
      if (categoryId) navigate(`/catalogue/type/${categoryId}`);
      else navigate(`/catalogue`);
      return;
    }

    if (pageRoute === "subcatalogue") {
      if (subcatalogueMatch && subcatalogueMatch[1]) {
        // clear only sub selection when navigating to subcatalogue list
        try {
          localStorage.removeItem("catalogueSelectedSub");
          const raw = localStorage.getItem("catalogueLastSelection");
          if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed?.level === "sub") {
              localStorage.removeItem("catalogueLastSelection");
            }
          }
        } catch (e) {}
        navigate(`/catalogue/type/sub-catalogue/${subcatalogueMatch[1]}`);
        return;
      }

      const deriveTypeId = () => {
        if (Array.isArray(catalogTypeList) && catalogTypeList.length > 0) return catalogTypeList[0]?.id || catalogTypeList[0]?._id;
        if (Array.isArray(catalogSubList) && catalogSubList.length > 0) return catalogSubList[0]?.typeId || catalogSubList[0]?.type?.id || catalogSubList[0]?._id;
        if (catalogueDetails) return catalogueDetails?.typeId || catalogueDetails?.type?.id;
        return null;
      };

      let typeId = deriveTypeId();
      if (!typeId) {
        if (savedSelection?.type?.id) typeId = savedSelection.type.id;
        else if (savedSelection?.legacy?.level === 'type') typeId = savedSelection.legacy.id;
      }
      if (typeId) navigate(`/catalogue/type/sub-catalogue/${typeId}`);
      else navigate(`/catalogue/type/sub-catalogue`);
      return;
    }
  }

  //searching feature

  // Filter logic (runs whenever searchTerm changes)
  const filteredResults = useMemo(() => {
    if (!searchTerm) return [];

    const lower = searchTerm.toLowerCase();

    const safeGetLabel = (item) => {
      if (!item) return "";
      return (
        item.label || item.title || item.name || item?.displayName || ""
      ).toString();
    };

    const categories = (categoryList || [])
      .filter((c) => safeGetLabel(c).toLowerCase().includes(lower))
      .map((c) => ({ ...c, source: "category" }));

    const types = (catalogTypeList || [])
      .filter((t) => safeGetLabel(t).toLowerCase().includes(lower))
      .map((t) => ({ ...t, source: "type" }));

    const subs = (catalogSubList || [])
      .filter((s) => safeGetLabel(s).toLowerCase().includes(lower))
      .map((s) => ({ ...s, source: "subcategory" }));

    const details = (catalogueDetails || [])
      .filter((d) => safeGetLabel(d).toLowerCase().includes(lower))
      .map((d) => ({ ...d, source: "detail" }));

    return [...categories, ...types, ...subs, ...details];
  }, [searchTerm, categoryList, catalogTypeList, catalogSubList, catalogueDetails]);


  return (
    <>
      <Box mb={3}>
        <Grid
          container
          alignItems="center"
          justifyContent="space-between"
          spacing={2}
        >
          <Grid item>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              {location.pathname === "/catalogue" ? (
                <Typography
                  onClick={onBack}
                  sx={{
                    fontSize: {
                      xs: "16px",
                      sm: "18px",
                      md: "20px",
                      lg: "22px",
                    },
                    cursor: "pointer",
                    fontWeight: 550,
                    whiteSpace: "nowrap",
                  }}
                >
                  {t("catalogue.catalogue")}
                </Typography>
              ) : (
                <Breadcrumbs
                  onBack={onBack}
                  onHomeClick={onBack}
                  catalogDataList={
                    catalogTypeList
                      ? catalogTypeList
                      : catalogSubList
                        ? catalogSubList
                        : catalogueDetails
                  }
                />
              )}
            </Box>
          </Grid>

          {/* Search bar - hide on single catalogue detail pages */}
          {pathname && pathname.includes("/sigle-catalogue/") ? null : (
          <Grid item sx={{ flexGrow: 1 }} xs={12} sm={6} md={4} lg={3.7}>
            <Box
              sx={{
                position: 'relative',
                display: "flex",
                alignItems: "center",
                bgcolor: "background.paper",
                borderRadius: "8px",
                border: "1px solid",
                borderColor: "divider",
                height: "40px",
                pl: 1.5,
                pr: 2,
                gap: 1,
                width: "100%",
              }}
            >
              <SearchIcon sx={{ color: "text.disabled", fontSize: "20px" }} />
              <input
                type="text"
                placeholder={t("accounts.search")}
                value={searchTerm}
                onChange={(e) => {
                  const v = e.target.value;
                  setSearchTerm(v);
                  if (typeof onSearch === "function") onSearch(v);
                  setShowDropdown(Boolean(v));
                }}
                onFocus={() => setShowDropdown(Boolean(searchTerm))}
                onBlur={() => setTimeout(() => setShowDropdown(false), 150)}
                style={{
                  border: "none",
                  outline: "none",
                  width: "100%",
                  fontSize: "14px",
                  backgroundColor: "transparent",
                  color: "inherit",
                }}
              />
            </Box>
            {/* Dropdown */}
            {showDropdown && filteredResults && filteredResults.length > 0 && (
              <Box
                sx={{
                  position: "absolute",
                  mt: 6,
                  width: { xs: "100%", sm: "30%", md: "25%", lg: "20%" },
                  bgcolor: "background.paper",
                  boxShadow: 1,
                  borderRadius: 1,
                  zIndex: 1000,
                  maxHeight: 300,
                  overflow: "auto",
                }}
              >
                {filteredResults.map((r, idx) => {
                  const label = r.label || r.title || r.name || r.displayName || "Untitled";
                  const onSelect = () => {
                    // navigate depending on source
                    if (r.source === "category") {
                      navigate(`/catalogue/type/${r.id || r._id}`);
                    } else if (r.source === "type") {
                      navigate(`/catalogue/type/${r.id || r._id}`);
                    } else if (r.source === "subcategory") {
                      navigate(`/catalogue/type/sub-catalogue/${r.id || r._id}`);
                    } else if (r.source === "detail") {
                      // if details have parent ids, try to navigate to detail route
                      navigate(`/catalogue/type/${r.parentId || r.typeId || r.categoryId || (savedSelection?.id || 1)}`);
                    } else {
                      navigate("/catalogue");
                    }
                    setSearchTerm("");
                    setShowDropdown(false);
                  };

                  return (
                    // <Box
                    //   key={idx}
                    //   onMouseDown={onSelect}
                    //   sx={{
                    //     px: 2,
                    //     py: 1,
                    //     cursor: "pointer",
                    //     borderBottom: "1px solid",
                    //     borderColor: "divider",
                    //     '&:hover': { bgcolor: 'action.hover' },
                    //   }}
                    // >
                    //   <Typography variant="body2">{label}</Typography>
                    //   <Typography variant="caption" color="textSecondary">
                    //     {t(`catalogue.${r.source}`) || r.source}
                    //   </Typography>
                    // </Box>
                    <>
                    </>
                  );
                })}
              </Box>
            )}
          </Grid>
          )}
        </Grid>
      </Box>

      <Divider sx={{ my: 1 }} />
    </>
  );
};

export default CatalogueTabsAndSearch;
