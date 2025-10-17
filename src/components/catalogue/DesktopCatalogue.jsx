import {
    Box,
    Grid,
    Stack,
    Typography,
    Divider,
    Dialog,
    DialogContent,
    Button,
    IconButton,
    Tooltip,
    useTheme,
} from "@mui/material";
import { createCatalogue, createAdminProductType } from "../../apis/apiEndPoints";
import MuiTypography from "../common/MuiTypography";
import PreviewButton from "../profile/design/PreviewButton";
import SaveCancelButtons from "../common/SaveCancelButtons";
import { setAlert } from "../../redux/configSlice";
import { useDispatch } from "react-redux";
import { setPostCatalogueDataValue } from "../../redux/catalogueSlice";
import { useState, useEffect } from "react";
import PaymentMethodSelector from "../common/PaymentMethodSelector";
import SubmitButton from "../common/SubmitButton";
import UploadDoc from "../upload/UploadDoc";
import { getDocIcon, getFileFormat, getFileName } from "../../utils/file";
import { Eye } from "iconsax-react";
import { Trash } from "iconsax-react";
import MuiDialog from "../common/MuiDialog";
import DocumentViewer from "../upload/DocumentViewer";
import { deleteFileUrl } from "../../apis/apiEndPoints";
import { useSelector } from "react-redux";
import { setIsUploading } from "../../redux/onboardingSlice";
import { ALERT_TYPE } from "../../utils/constants/config";
import { Close } from "@mui/icons-material";
import { useMediaQuery } from "@mui/material";
import FormFields from "../common/CatalogueFormFields";

const IMAGE_URL = import.meta.env.VITE_IMAGE_BASE_URL;





function DesktopCatalogue({
    adField,
    onValueChange,
    onDateValueChange,
    onAdPreview,
    onSave,
    onCancel,
    t,
    isEdit,
    openPaymentDialog = false,
    categoryOptions = [],
    typeOptions = [],
    handleClosePayment = () => { },
}) {
    const { profileData } = useSelector((state) => state.profile);
    const [openSpecDialog, setOpenSpecDialog] = useState(false);
    const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
    const [selectedFile, setSelectedFile] = useState();
    const [currentFile, setCurrentFile] = useState(null);
    const [open, setOpen] = useState(false);

    const dispatch = useDispatch();
    const theme = useTheme();
    const isMobileScreen = useMediaQuery(theme.breakpoints.down('sm'));

    function onDeleteDialogClose() {
        setOpenDeleteDialog(false);
    }

    async function onDeleteDialogOpen(file) {
        setSelectedFile(file);
        setOpenDeleteDialog(true);
    }

    const handleSave = () => {
        const missingField = adField.find(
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
                    message: `Please fill the required field: ${missingField.label || missingField.title}`,
                })
            );
            return;
        }

        onSave?.(adField);
    };

    const handleCancel = () => {
        onCancel?.();
    };

    //viewer dialog
    function onViewerOpen(file) {
        const fileUrl = file.includes("https:") ? file : IMAGE_URL + file;
        setCurrentFile(fileUrl);
        setOpen(true);
    }

    function onCloseViewer() {
        setCurrentFile(null);
        setOpen(false);
    }

    const deleteFile = async () => {
        try {
            dispatch(setIsUploading({ id: "specification", status: true }));

            if (profileData?.id && selectedFile) {
                const fileName = getFileName(selectedFile);
                await deleteFileUrl(profileData.id, fileName);
            }

            dispatch(
                setAlert({
                    show: true,
                    type: ALERT_TYPE.success,
                    message: t("onboarding.file_deleted"),
                })
            );

            onValueChange("specification", null);

            onDeleteDialogClose();

        } catch (err) {
            dispatch(
                setAlert({
                    show: true,
                    type: ALERT_TYPE.error,
                    message: err?.message || "Failed to delete file",
                })
            );
        } finally {
            dispatch(setIsUploading({ id: null, status: false }));
        }
    };

    const handleSubmit = async () => {
        // 🔍 Validation check for missing required fields
        const missingField = adField.find(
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
                    message: `Please fill the required field: ${missingField.label || missingField.title}`,
                })
            );
            return;
        }

        // ✅ Build payload
        const data = adField.reduce((acc, field) => {
            switch (field.id) {
                case "category":
                    acc["categoryId"] = Number(field.value); // already numeric id
                    break;
                case "productType":
                    acc["typeId"] = Number(field.value); // already numeric id
                    break;
                case "productTitle":
                    // If options are present map selected id -> label (so backend receives the product title string)
                    if (Array.isArray(field.options) && field.value !== undefined && field.value !== null && field.value !== "") {
                        const found = field.options.find((opt) => opt.id === field.value);
                        acc["title"] = found ? found.label : field.value;
                    } else {
                        acc["title"] = field.value;
                    }
                    break;

                case "productname":
                    // Map UI field 'productname' to backend 'productName'
                    acc["productName"] = field.value;
                    break;

                case "photos":
                    // field.value can be array of strings (legacy keys) or array of objects {key, url}
                    // Prefer sending public URLs returned by upload endpoint (obj.url) when available
                    acc["mediaKeys"] = (field.value || []).map((f) => {
                        if (!f) return f;
                        if (typeof f === "string") return f; // legacy key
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

        console.log("🚀 Final Payload for API:", data);

        try {
            const response = await createCatalogue(data);
            dispatch(
                setAlert({
                    show: true,
                    type: "success",
                    message: "Catalogue submitted successfully!",
                })
            );
            console.log("API response", response);
        } catch (error) {
            dispatch(
                setAlert({
                    show: true,
                    type: "error",
                    message: error?.message || "Failed to submit catalogue",
                })
            );
        }
    };




    const renderFormFields = (field) => {
        if (!field) return null;
        console.log("field details :-------------------", field.id);

        const isRequired = field?.validation?.required || field?.required;

        const fieldId = field?.id;
        const updatedField = { ...field };

        if (isMobileScreen) {
            if (fieldId === "productType") {
                updatedField.label = t("catalogue.productForm.type.mobile_label");
                updatedField.placeholder = t("catalogue.productForm.type.mobile_placeholder");
            }
            if (fieldId === "photos") {
                updatedField.label = t("catalogue.productForm.photos.mobile_label")
            }
            if (fieldId === "category") {
                updatedField.placeholder = t("catalogue.productForm.category.mobile_placeholder");
            }
        }

        if (field.id === "specification") {
            const handleSpecificationFileChange = (id, value) => {
                const newFiles = typeof value === "function" ? value(field?.value) : value;
                const singleFile = Array.isArray(newFiles) ? newFiles[0] : newFiles;

                if (!singleFile) {
                    onValueChange(id, null);
                    setOpenSpecDialog(false);
                    return;
                }

                const isPDF =
                    (typeof singleFile === "object" && singleFile?.type === "application/pdf") ||
                    (typeof singleFile === "string" && singleFile.endsWith(".pdf"));

                if (!isPDF) {
                    dispatch(setAlert({
                        show: true,
                        type: "error",
                        message: "Only PDF files are allowed",
                    }));
                    return;
                }

                onValueChange(id, singleFile);
                setOpenSpecDialog(false);
            };

            return (
                <>

                    <Box key={field.id} sx={{ mb: 4 }}>
                        <Grid container spacing={0.5}>
                            <Grid item xs={12}>
                                <Button
                                    variant="outlined"
                                    onClick={() => setOpenSpecDialog(true)}
                                    sx={{ minWidth: "120px", maxWidth: "400px" }}
                                >
                                    {field?.label || "Upload Specification (PDF only)"}

                                </Button>

                                {field?.value && (
                                    <Box
                                        sx={{
                                            width: "100%",
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "space-between",
                                            mt: 1.5,
                                        }}
                                    >
                                        <Box sx={{ display: "flex", alignItems: "center" }}>
                                            <Box
                                                component="img"
                                                src={getDocIcon(field.value)}
                                                alt="icon"
                                                sx={{ width: 35, mr: 1.5 }}
                                            />

                                            <Box>
                                                <MuiTypography
                                                    variant="subtitle1"
                                                    className="text-ellipsis"
                                                    sx={{ maxWidth: "300px", mb: "-6px" }}
                                                >
                                                    {getFileName(field?.value)}
                                                </MuiTypography>
                                                <MuiTypography
                                                    variant="subtitle3"
                                                    className="text-ellipsis"
                                                    sx={{ maxWidth: "300px" }}
                                                >
                                                    {t("upload.file_format")}&nbsp; {getFileFormat(field.value)}
                                                </MuiTypography>
                                            </Box>
                                        </Box>

                                        <Box sx={{ display: "flex", alignItems: "center" }}>
                                            <Tooltip title={t("view")} placement="bottom">
                                                <IconButton
                                                    onClick={() => onViewerOpen(field?.value)}
                                                >
                                                    <Eye size={20} />
                                                </IconButton>
                                            </Tooltip>

                                            <Tooltip title={t("onboarding.delete")} placement="bottom">
                                                <IconButton
                                                    onClick={() => onDeleteDialogOpen(field?.value)}
                                                    sx={{ color: "error.main" }}
                                                >
                                                    <Trash size={20} />
                                                </IconButton>
                                            </Tooltip>
                                        </Box>
                                    </Box>
                                )}
                            </Grid>
                        </Grid>
                    </Box>

                    <Dialog
                        open={openSpecDialog}
                        onClose={() => setOpenSpecDialog(false)}
                        maxWidth="xs"
                        fullWidth
                    >
                        <IconButton
                            onClick={() => setOpenSpecDialog(false)}
                            sx={{
                                position: "absolute",
                                top: 8,
                                right: 8,
                                color: (theme) => theme.palette.grey[500],
                            }}
                            aria-label="close"
                        >
                            <Close />
                        </IconButton>
                        {/* <h1>Hello world</h1> */}
                        <DialogContent sx={{ py: 4 }}>
                            <UploadDoc
                                id={field.id}
                                label="Upload Specification (PDF)"
                                value={field.value}
                                onSelectFiles={handleSpecificationFileChange}
                                acceptedFileTypes={["application/pdf"]}
                                multipleFiles={false}
                                isDisabled={false}
                            />

                            <Box sx={{ display: "flex", justifyContent: "center", mt: 3 }}>
                                <Button variant="contained" onClick={() => setOpenSpecDialog(false)}>
                                    {t("catalogue.close")}
                                </Button>
                            </Box>
                        </DialogContent>

                    </Dialog>
                </>
            );
        }

        return (
            <Box key={field.id} sx={{ mb: 4 }}>
                <Grid container spacing={0.5}>
                    <Grid item xs={12}>
                        <Stack direction="row" spacing={0.5} alignItems="flex-start">
                            <MuiTypography variant="h5" sx={{ pt: 1 }}>
                                {updatedField?.label || updatedField?.title}
                            </MuiTypography>
                            {isRequired && (
                                <MuiTypography sx={{ color: "error.main", pt: 1 }}>*</MuiTypography>
                            )}
                        </Stack>
                    </Grid>

                    <Grid item xs={12}>
                        <FormFields
                            id={updatedField?.id}
                            placeholder={updatedField?.placeholder}
                            value={updatedField?.value}
                            options={updatedField?.options}
                            onValueChange={onValueChange}
                            onInputChange={(id, value, options) => {
                                // If caller passes options, update via Redux similar to AddCatalogue
                                // We expect parent (AddCatalogue) to have provided setPostCatalogueDataValue via onValueChange
                                // Fallback: dispatch directly to update field options
                                try {
                                    // Try to update value only
                                    onValueChange?.(id, value);
                                } catch (e) {
                                    // ignore
                                }
                            }}
                            type={updatedField?.type}
                            multipleFiles={updatedField?.multipleFiles}
                            fileTypes={updatedField?.fileTypes}
                            showTitle={false}
                            isAssets={updatedField?.isAssets}
                            isLogo={updatedField?.isLogo}
                            fields={adField}
                            onCreateProductTitle={async (productTitle) => {
                                // Create a new product title under selected catalogue type
                                const selectedTypeField = adField.find((f) => f.id === "productType");
                                const selectedTypeId = selectedTypeField?.value;
                                if (!selectedTypeId) {
                                    dispatch(
                                        setAlert({ show: true, type: "error", message: "Please select a sub-category first" })
                                    );
                                    return;
                                }

                                try {
                                    dispatch(setIsUploading({ id: "productTitle", status: true }));
                                    const res = await createAdminProductType(Number(selectedTypeId), productTitle);
                                    // Update options for productTitle in redux via onValueChange pattern used elsewhere
                                    const currentOptions = updatedField?.options || [];
                                    const newOption = { id: res.data?.data?.id || res.id || res?.id, label: res.data?.data?.productType || res.productType || res?.productType };
                                    const merged = [...currentOptions.filter((o) => o.id !== newOption.id), newOption];
                                    // Update options and set value to the new option id in redux
                                    dispatch(setPostCatalogueDataValue({ id: updatedField?.id, value: newOption.id, options: merged }));
                                    dispatch(
                                        setAlert({ show: true, type: "success", message: "Product type added" })
                                    );
                                } catch (err) {
                                    dispatch(
                                        setAlert({ show: true, type: "error", message: err?.message || "Failed to add product type" })
                                    );
                                } finally {
                                    dispatch(setIsUploading({ id: "productTitle", status: false }));
                                }
                            }}
                        />
                    </Grid>
                </Grid>
            </Box>
        );
    };

    return (
        <Box sx={{ width: "100%" }}>
            <Box
                sx={{
                    display: "flex",
                    flexDirection: { xs: "column", sm: "row" },
                    justifyContent: "space-between",
                    alignItems: { xs: "flex-start", md: "center" },
                    pt: 3,
                    pb: 3,
                    gap: { xs: 2, md: 0 },
                }}
            >
                <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                    <Typography variant="h2">{t("catalogue.basic_information")}</Typography>
                    <Typography variant="h5">
                        {profileData?.userType === "client"
                            ? t("catalogue.basic_information_subtitle_client")
                            : t("catalogue.basic_information_subtitle")}
                    </Typography>
                </Box>

                <Box
                    sx={{
                        display: "flex",
                        gap: 0.5,
                        justifyContent: { xs: "flex-start", sm: "flex-end" },
                        width: { xs: "100%", sm: "auto" },
                    }}
                >
                    <SaveCancelButtons
                        onSave={handleSave}
                        onCancel={handleCancel}
                        label={t("common.save")}
                    />
                </Box>
            </Box>


            <Divider sx={{ mb: 4 }} />

            <Box sx={{ mt: 3, mb: 4 }}>
                {adField?.map((field) => renderFormFields(field))}
            </Box>

            {
                isMobileScreen ? <Box sx={{ mt: 2, display: "flex", gap: 2, justifyContent: "flex-end" }}>
                    <PreviewButton onClick={onAdPreview} />
                    <SaveCancelButtons onSave={handleSave} onCancel={handleCancel} label={t("common.save")} />
                </Box> : <Box sx={{ mt: 2, display: "flex", gap: 0.5, justifyContent: "flex-end" }}>
                    <PreviewButton onClick={onAdPreview} />
                    <SubmitButton onClick={handleSubmit} variant="outlined">
                        {t("common.submit")}
                    </SubmitButton>
                </Box>
            }



            <Dialog
                open={openPaymentDialog}
                onClose={(event, reason) => {
                    if (reason !== "backdropClick") {
                        handleClosePayment();
                    }
                }}
                maxWidth="md"
            >
            </Dialog>
            <MuiDialog
                title={t("delete_document")}
                open={openDeleteDialog}
                handleClose={onDeleteDialogClose}
                handleSuccess={deleteFile}
                yesLabel={t("delete")}
                noLabel={t("cancel")}
            />
            {currentFile && open && (
                <DocumentViewer
                    open={open}
                    handleClose={onCloseViewer}
                    type={getFileFormat(currentFile)}
                    name={getFileName(currentFile)}
                    path={currentFile}
                />
            )}
        </Box>
    );
}

export default DesktopCatalogue;
