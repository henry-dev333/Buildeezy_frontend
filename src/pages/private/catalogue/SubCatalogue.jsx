import { Box, Grid, Typography, Button } from "@mui/material";
import { ShoppingCart as ShoppingCartIcon } from "@mui/icons-material";
import { useTranslation } from "react-i18next";
import CatalogueTabsAndSearch from "../../../components/catalogue/CatalogueTabsAndSearch";
import CommonCard from "../../../components/catalogue/CommonCard";
import Defultimage from "../../../assets/images/Defultimage.jpg";

import { useState } from "react";
import { useDispatch } from "react-redux";
import { setAlert } from "../../../redux/configSlice";
import { ALERT_TYPE } from "../../../utils/constants/config";
import { getCatalogue } from "../../../apis/apiEndPoints";
import { useEffect } from "react";
import { useParams } from "react-router-dom";
import AdListSkeleton from "../../../components/skeleton/AdListSkeleton";
import { useNavigate } from "react-router-dom";

// Sample room data
export default function SubCatalogue() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [catalogSubList, setCatalogSubList] = useState({});
  const [searchTerm, setSearchTerm] = useState("");

  const handleCardClick = (categoryId) => {
    // save selected subcatalogue for breadcrumbs fallback (store separately)
    try {
      const item = catalogSubList?.data?.find((c) => c.id === categoryId) || {};
      const title = item?.title || item?.label || item?.name || item?.displayName || "";
      const payload = { id: categoryId, title };
      localStorage.setItem("catalogueSelectedSub", JSON.stringify(payload));
      // legacy key
      localStorage.setItem("catalogueLastSelection", JSON.stringify({ level: "sub", ...payload }));
    } catch (e) {}
    navigate(`/catalogue/type/sub-catalogue/sigle-catalogue/${categoryId}`);
    // setSelectedRoom(categoryId);
  };

  const handleGoToCart = () => {
    navigate("/catalogue/checkout");
  };

  useEffect(() => {
    async function CatalogueCategoryList() {
      try {
        setLoading(true);

        const response = await getCatalogue(id);
        console.log("catalog sub list", response.data);
        setCatalogSubList(response?.data);
        setLoading(false);
      } catch (error) {
        dispatch(
          setAlert({
            show: true,
            type: ALERT_TYPE.error,
            message: error?.message,
          })
        );
        setLoading(false);
      }
    }
    CatalogueCategoryList();
  }, []);

  if (loading) {
    return <AdListSkeleton />;
  }

  return (
    <Box p={0}>
      <CatalogueTabsAndSearch
        catalogSubList={catalogSubList?.data}
        page={`/catalogue/type/sub-catalogue/`}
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
          {t("catalogue.go_to_cart") || "Go to cart"}
        </Button>
      </Box>
      <Grid container spacing={3} mt={2}>
        {catalogSubList?.data && catalogSubList?.data.length > 0 ? (
          catalogSubList?.data
            .filter((item) => {
              if (!searchTerm) return true;
              const label = (item?.title || item?.label || item?.name || "").toString().toLowerCase();
              return label.includes(searchTerm.toLowerCase());
            })
            .map((item, index) => (
            <Grid item xs={12} sm={6} md={4} xl={3} key={index}>
              <CommonCard
                title={t(item?.title) || "No Title"}
                price={item.price}
                image={
                  item?.catalogueImages[0]?.imageUrl ||
                  Defultimage ||
                  item?.catalogueImages?.[0]?.imageUrl
                }
                description={item?.description}
                onClick={() => {
                  // console.log("Card clicked:", item.id);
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
