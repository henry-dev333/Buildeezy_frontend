import { Typography, Box } from "@mui/material";
import { Home2 } from "iconsax-react";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router-dom";

const BreadcrumbsAddCatalogue = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { id } = useParams(); // check if `id` is present in route

    const isEdit = Boolean(id); // true if editing, false if adding

    const handleNavigateHome = () => navigate("/catalogue");
    const handleNavigateCatalogue = () => navigate("/catalogue");

    return (
        <Box display="flex" alignItems="center" gap={1} flexWrap="wrap">
            {/* Home Icon */}
            <Box
                onClick={handleNavigateHome}
                sx={{ cursor: "pointer", display: "flex", alignItems: "center" }}
            >
                <Home2 size="20" variant="Linear" color="#4B5563" />
            </Box>

            <Typography color="gray">{">"}</Typography>

            {/* Catalogue (clickable) */}
            <Box>
                <Typography
                    onClick={handleNavigateCatalogue}
                    sx={{
                        fontSize: {
                            xs: "12px",
                            sm: "14px",
                            md: "16px",
                        },
                        cursor: "pointer",
                        fontWeight: 500,
                        color: "#4B5563",
                    }}
                >
                    {t("catalogue.catalogue")}
                </Typography>
            </Box>

            <Typography color="gray">{">"}</Typography>

            {/* Add or Edit Catalogue (active) */}
            <Box
                sx={{
                    backgroundColor: "#F3F4F6",
                    padding: "4px 10px",
                    borderRadius: "6px",
                }}
            >
                <Typography
                    sx={{
                        fontSize: {
                            xs: "12px",
                            sm: "14px",
                            md: "16px",
                        },
                        fontWeight: 600,
                        color: "#111827",
                    }}
                >
                    {isEdit
                        ? t("catalogue.edit_catalogue")
                        : t("catalogue.add_catalogue")}
                </Typography>
            </Box>
        </Box>
    );
};

export default BreadcrumbsAddCatalogue;
