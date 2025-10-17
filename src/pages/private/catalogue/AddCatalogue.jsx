import {
    Box,
    Divider,
    Typography,
    useMediaQuery,
    useTheme,
} from "@mui/material";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";

import BreadcrumbsAddCatalogue from "../../../components/catalogue/BreadcrumbsAddCatalogue";
import DesktopCatalogue from "../../../components/catalogue/DesktopCatalogue";
import MuiTypography from "../../../components/common/MuiTypography";
import QuestionSkeleton from "../../../components/skeleton/QuestionSkeleton";
import SpinnerLoader from "../../../components/common/SpinnerLoader";

import {
    setCatalogueResponse,
    setPostCatalogueData,
    setPostCatalogueDataValue,
} from "../../../redux/catalogueSlice";
import { setAlert, setLoading } from "../../../redux/configSlice";
import { useContext } from "react";
// import { ThemeContext } from "../../../context/ThemeContext";

import { CATALOGUE_QUESTIONS } from "../../../utils/constants/catalogue";
import { FIELD_TYPES } from "../../../utils/constants/login";
import { ALERT_TYPE } from "../../../utils/constants/config";
import { ROUTES } from "../../../utils/constants/route";

import { postAdUrl, getCatalogueType, getCatalogueCategory, getProductTypesByCatalogueType, createCatalogue } from "../../../apis/apiEndPoints";
import { getLocalStorage } from "../../../utils/localStorageUtils";
import { IP_LOCAL_DATA, USER_DATA } from "../../../utils/constants/auth";
import { cloneDeep, isArray } from "lodash";
import TimeSelectionPopup from "../../../components/catalogue/TimeSelectionPopup";
import BackButton from "../../../components/common/BackButton";
import PreviewCatalogueDetails from "../../../components/previewCatalogueDetails";

function AddCatalogue({ isEdit = false }) {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("lg"));
    const { t } = useTranslation();

    const [loader, setLoader] = useState(false);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [showPreview, setShowPreview] = useState(false);
    const [openPreviewDialog, setOpenPreviewDialog] = useState(false);

    const { postCatalogueData } = useSelector((state) => state.catalogue);
    const { loading } = useSelector((state) => state.config);

    const ipLocation = JSON.parse(getLocalStorage(IP_LOCAL_DATA));
    const user = JSON.parse(getLocalStorage(USER_DATA));

    const [adField, setAdField] = useState([]);
    console.log("🚀 ~ AddCatalogue ~ adField:", adField)
    const [categoryOptions, setCategoryOptions] = useState([]);
    const [typeOptions, setTypeOptions] = useState([]);

    useEffect(() => {
        async function fetchCategoryOptions() {
            try {
                const res = await getCatalogueCategory();
                
                console.log("🚀 ~ fetchCategoryOptions ~ res:", res)
                const formatted = res.data?.data?.map((item) => ({
                    id: item.id,
                    label: item.title,
                })) || [];
                setCategoryOptions(formatted);
            } catch (error) {
                console.error("Error fetching categories:", error);
            }
        }

        fetchCategoryOptions();
    }, []);

    useEffect(() => {
        if (!isEdit && categoryOptions.length) {
            const initializedFields = CATALOGUE_QUESTIONS.map((field) => {
                const existing = postCatalogueData.find((f) => f.id === field.id);
                let updatedField = { ...field };

                if (field.id === "category") {
                    updatedField.options = categoryOptions;
                }
                    if (field.id === "productType") {
                    updatedField.options = typeOptions;
                    // make productType required
                    updatedField.validation = {
                        ...(updatedField.validation || {}),
                        required: true,
                    };
                    updatedField.required = true;
                }

                    // if (field.id === "productTitle") {
                    //     // make productTitle required by default when initializing
                    //     updatedField.validation = {
                    //         ...(updatedField.validation || {}),
                    //         required: true,
                    //     };
                    //     updatedField.required = true;
                    // }

                updatedField.value =
                    existing?.value ??
                    field.defaultValue ??
                    (field.type === FIELD_TYPES.multipleSelect ? [] : "");

                return updatedField;
            });

            dispatch(setPostCatalogueData(initializedFields));
        }
    }, [categoryOptions, typeOptions, dispatch, isEdit]);

    // Watch for category change
    useEffect(() => {
        const selectedCategory = postCatalogueData.find((item) => item.id === "category")?.value;
        if (selectedCategory) {
            getCatalogueType(selectedCategory)
                .then((res) => {
                    const formatted = res.data?.data?.map((item) => ({
                        id: item.id,
                        label: item.title,
                    })) || [];
                    setTypeOptions(formatted);

                    // update the field in the redux state
                    dispatch(setPostCatalogueDataValue({
                        id: "productType",
                        value: "",
                        options: formatted,
                    }));
                    // clear productTitle options when types change
                    dispatch(setPostCatalogueDataValue({ id: "productTitle", value: "", options: [] }));
                })
                .catch((err) => {
                    console.error("Error fetching types:", err);
                });
        }
    }, [postCatalogueData.find((item) => item.id === "category")?.value]);

    // Watch for catalogue type (productType) change to fetch product titles
    useEffect(() => {
        const selectedType = postCatalogueData.find((item) => item.id === "productType")?.value;
        console.log("🚀 ~ selectedType:", selectedType)
        if (selectedType) {
            getProductTypesByCatalogueType(selectedType)
                .then((res) => {
                    const formatted = res.data?.data?.map((item) => ({ id: item.id, label: item.productType })) || [];
                    // set options for productTitle field
                    console.log("🚀 ~ formatted:", formatted)
                    dispatch(setPostCatalogueDataValue({ id: "productTitle", value: "", options: formatted, validation: { required: true }, required: true }));
                })
                .catch((err) => {
                    console.error("Error fetching product titles:", err);
                    dispatch(setPostCatalogueDataValue({ id: "productTitle", value: "", options: [] }));
                });
        }
    }, [postCatalogueData.find((item) => item.id === "productType")?.value]);

    useEffect(() => {
        setAdField(cloneDeep(postCatalogueData));
    }, [postCatalogueData]);

    function onValueChange(id, value) {
        dispatch(setPostCatalogueDataValue({ id, value }));
    }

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
                value = isArray(value)
                    ? value.map((url) => processUrl(url))
                    : processUrl(value);
            }

            // Special handling: if this is productTitle field, the UI stores the selected option id
            // but backend expects the product title string. Convert id -> label if possible.
            if (item.id === "productTitle") {
                // item.options is expected to be an array of { id, label }
                if (Array.isArray(item.options) && item.value !== undefined && item.value !== null && item.value !== "") {
                    const found = item.options.find((opt) => opt.id === item.value);
                    if (found) value = found.label;
                }
            }

            return { [item.id]: value };
        });

        return Object.assign({}, ...mapped);
    }

    async function postCatalogueItem(data) {
        try {
            dispatch(setLoading(true));
            const payload = {
                data: {
                    type: isEdit ? "update_catalogue" : "create_catalogue",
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

    function onSubmit() {
        // Build payload matching createCatalogue endpoint (same as DesktopCatalogue.handleSubmit)
        const data = postCatalogueData.reduce((acc, field) => {
            switch (field.id) {
                case "category":
                    acc["categoryId"] = Number(field.value);
                    break;
                case "productType":
                    acc["typeId"] = Number(field.value);
                    break;
                case "productTitle":
                    if (Array.isArray(field.options) && field.value !== undefined && field.value !== null && field.value !== "") {
                        const found = field.options.find((opt) => opt.id === field.value);
                        acc["title"] = found ? found.label : field.value;
                    } else {
                        acc["title"] = field.value;
                    }
                    break;

                case "productname":
                    acc["productName"] = field.value;
                    break;
                case "photos":
                    acc["mediaKeys"] = (field.value || []).map((f) => {
                        if (!f) return f;
                        if (typeof f === "string") return f;
                        return f.url || f.key || "";
                    }).filter(Boolean);
                    break;
                case "specification":
                    acc["productInformationFile"] = field.value?.[0] || null;
                    break;
                case "price":
                    acc["price"] = Number(field.value);
                    break;
                case "promotions":
                    acc["promotionPrice"] = Number(field.value);
                    break;
                case "information":
                    acc["description"] = field.value;
                    break;
                default:
                    break;
            }
            return acc;
        }, {});

        console.log("🚀 Final Payload for createCatalogue API:", data);

        // call createCatalogue endpoint
        (async () => {
            try {
                dispatch(setLoading(true));
                const response = await createCatalogue(data);
                dispatch(
                    setAlert({
                        show: true,
                        type: ALERT_TYPE.success,
                        message: t("catalogue.catalogue_submitted_success") || "Catalogue submitted successfully!",
                    })
                );
                console.log("createCatalogue response", response);
                // optionally set catalogue response in state
                dispatch(setCatalogueResponse(response?.data?.data));
            } catch (err) {
                dispatch(
                    setAlert({
                        show: true,
                        type: ALERT_TYPE.error,
                        message: err?.message || "Failed to submit catalogue",
                    })
                );
            } finally {
                dispatch(setLoading(false));
            }
        })();
    }

    function handleOpenPreview() {
        // Validate required fields in postCatalogueData before allowing preview
        const missingField = postCatalogueData.find(
            (field) =>
                (field?.validation?.required || field?.required) &&
                (!field.value || (Array.isArray(field.value) && field.value.length === 0) || (typeof field.value === "string" && field.value.trim() === ""))
        );

        if (missingField) {
            dispatch(
                setAlert({
                    show: true,
                    type: ALERT_TYPE.error,
                    message: `Please fill the required field: ${missingField.label || missingField.title}`,
                })
            );
            return;
        }
        // Show preview inline (replace form content). Data is stored in redux so toggling preview
        // will not lose the form values.
        setShowPreview(true);
    }

    function handleClosePreview() {
        setOpenPreviewDialog(false);
    }

    const catalogTypeList = {
        categoryName: "catalogue.catalogue",
        subCategoryName: "catalogue.add_catalogue",
    };

    const onBack = () => {
        navigate(-1);
    };

    return (
        <Box
            sx={{
                height: "100%",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",

            }}
        >
            <Box sx={{ width: "100%", mb: 4 }}>
                {loading ? (
                    <QuestionSkeleton />
                ) : (
                    <Box
                        sx={{
                            width: { xs: "100%", lg: "70%" },
                            mx: "auto",
                        }}
                    >
                        {isMobile && <BackButton showText sx={{ mb: 1, p: 0 }} color="#709A1C" />}

                        <BreadcrumbsAddCatalogue
                            onBack={onBack}
                            onHomeClick={onBack}
                            catalogDataList={catalogTypeList}
                        />

                        <Typography
                            sx={{
                                fontWeight: "semibold",
                                fontSize: { xs: "1.2rem", sm: "2rem" },
                                mt: 2
                            }}
                        >
                            {t("catalogue.add_catalogue")}
                        </Typography>

                        <Divider sx={{ mt: 2, borderColor: theme.palette.divider }} />

                        {showPreview ? (
                            <PreviewCatalogueDetails
                                renderInline={true}
                                postCatalogueData={postCatalogueData}
                                catalogueData={mapCatalogueObject()}
                                onEdit={() => setShowPreview(false)}
                                onSubmit={onSubmit}
                            />
                        ) : (
                            <DesktopCatalogue
                                adField={adField}
                                onValueChange={onValueChange}
                                onSave={onSubmit}
                                onCancel={() => navigate("/" + ROUTES.catalogue)}
                                t={t}
                                isEdit={isEdit}
                                categoryOptions={categoryOptions}   // ✅ pass as prop
                                typeOptions={typeOptions}           // ✅ pass as prop
                                onAdPreview={handleOpenPreview}
                            />
                        )}
                    </Box>
                )}

                <TimeSelectionPopup
                    open={isDialogOpen}
                    onClose={() => setIsDialogOpen(false)}
                    onBack={() => setIsDialogOpen(false)}
                    onContinue={(val) => console.log("Continue with:", val)}
                />

                {loader && <SpinnerLoader />}
            </Box>

            {/* Preview is now a full page at /catalogue/preview */}
        </Box>
    );
}

export default AddCatalogue;
