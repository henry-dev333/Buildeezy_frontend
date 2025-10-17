import { Box, Button, Grid, Typography } from "@mui/material";
import CatalogueTabsAndSearch from "../../../components/catalogue/CatalogueTabsAndSearch";
import CommonCard from "../../../components/catalogue/CommonCard";
import Defultimage from "../../../assets/images/Defultimage.jpg";
import { ShoppingCart as ShoppingCartIcon } from "@mui/icons-material";


import { useState } from "react";
import { useDispatch } from "react-redux";
import { setAlert } from "../../../redux/configSlice";
import { ALERT_TYPE } from "../../../utils/constants/config";
import { getCatalogueCategory } from "../../../apis/apiEndPoints";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import AdListSkeleton from "../../../components/skeleton/AdListSkeleton";
import {
  Add as AddIcon,
} from "@mui/icons-material";

export default function Catalogue() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [categoryList, setCategoryList] = useState({});
  const [searchTerm, setSearchTerm] = useState("");


   const handleGoToCart = () => {
    navigate("/catalogue/checkout");
  };

  const handleCardClick = (categoryId) => {
    // save selection for breadcrumbs fallback (store separately)
    try {
      const item = categoryList?.data?.find((c) => c.id === categoryId) || {};
      const title = item?.title || item?.label || item?.name || "";
      const payload = { id: categoryId, title };
      localStorage.setItem("catalogueSelectedCategory", JSON.stringify(payload));
      // keep legacy key for compatibility
      localStorage.setItem("catalogueLastSelection", JSON.stringify({ level: "category", ...payload }));
    } catch (e) {
      // ignore storage errors
    }
    navigate(`/catalogue/type/${categoryId}`);
    setSelectedRoom(categoryId);
  };

  useEffect(() => {
    async function CatalogueCategoryList() {
      try {
        setLoading(true);
        const respose = await getCatalogueCategory();
        console.log("catalog category list", respose.data);
        setCategoryList(respose?.data);
        setLoading(false);
      } catch (error) {
        setLoading(false);
        dispatch(
          setAlert({
            show: true,
            type: ALERT_TYPE.error,
            message: error?.message,
          })
        );
      }
    }
    CatalogueCategoryList();
  }, []);

  const handleAdd = () => {
    navigate("/catalogue/add")
  }

  if (loading) {
    return <AdListSkeleton />;
  }

  return (
    <Box p={0}>
      <CatalogueTabsAndSearch
        selectedRoom={selectedRoom}
        onBack={() => setSelectedRoom(null)}
        categoryList={categoryList?.data}
        onSearch={setSearchTerm}
      />
      <Box
        sx={{
          width: { xs: "100%", sm: "auto" },
          display: "flex",
          justifyContent: { xs: "center", sm: "flex-end" },
          mt: { xs: 2, sm: 2 },
          gap: 3,
        }}

      >
        <Button
          variant="outlined"
          color="primary"
          startIcon={<ShoppingCartIcon />}
          onClick={handleGoToCart}
          sx={{
            borderRadius: "8px",
            px: 4,
            fontWeight: 500,
            fontSize: "12px",
            minHeight: "2.5rem",
            width: { xs: "100%", sm: "auto" },
            maxWidth: { xs: 300, sm: "none" },
          }}
        >
           {t("catalogue.go_to_cart") || "Fallback text"}
        </Button>

        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={handleAdd}
          sx={{
            borderRadius: "8px",
            px: 4,
            fontWeight: 500,
            fontSize: "12px",
            minHeight: "2.5rem",
            width: { xs: "100%", sm: "auto" },
            maxWidth: { xs: 300, sm: "none" },
          }}
        >
          {t("catalogue.add_catalogue")}
        </Button>
      </Box>
      <Grid container spacing={3} mt={2}>
        {categoryList?.data && categoryList?.data.length > 0 ? (
          // filter categories by search term
          categoryList?.data
            .filter((item) => {
              if (!searchTerm) return true;
              const label = (item?.title || item?.label || item?.name || "").toString().toLowerCase();
              return label.includes(searchTerm.toLowerCase());
            })
            .map((item, index) => (
            <Grid item xs={12} sm={6} md={4} xl={3} key={index}>
              <CommonCard
                title={t(item?.title) || "No Title"}
                image={item?.image || Defultimage}
                onClick={() => {
                  console.log("Card clicked:", item.id);
                  handleCardClick(item.id);
                }}
              />
            </Grid>
          ))
        ) : (
          <Grid item xs={12}>
            <Box
              display="flex"
              justifyContent="center"
              alignItems="center"
              minHeight="200px" // Adjust based on your layout
            >
              <Typography variant="h6" color="textSecondary">
                No Data
              </Typography>
            </Box>
          </Grid>
        )}
      </Grid>
    </Box>
  );
}
