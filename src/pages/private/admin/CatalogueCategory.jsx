import { useTheme } from "@emotion/react";
import { Close } from "@mui/icons-material";
// image cropping removed — saving images directly without cropping
import Table from "../../../components/Table";
import { colors } from "../../../styles/theme";
import { gridClasses } from "@mui/x-data-grid";
import { useDispatch, useSelector } from "react-redux";
import { Edit2, Trash, SearchNormal1 } from "iconsax-react";
import { ALERT_TYPE } from "../../../utils/constants/config";
import { useEffect, useState, useCallback, useRef } from "react";
import { setAlert, setLoading } from "../../../redux/configSlice";
import { IOSSwitch } from "../../../components/dashboard/IOSSwitch";
import MuiTypography from "../../../components/common/MuiTypography";
import AdListSkeleton from "../../../components/skeleton/AdListSkeleton";
import { FormField } from "../../../components/dashboard/AdminSharedComponent";
// react-image-crop removed
import {
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  InputBase,
  TextField,
  Typography,
  Select,
  MenuItem,
  FormControl,
  DialogActions,
  CircularProgress,
  Paper,
  List,
  ListItem,
  ListItemText,
  LinearProgress,
} from "@mui/material";
import {
  getAllAdminCatalogueCategory,
  createAdminCatalogueCategory,
  updateAdminCatalogueCategory,
  deleteAdminCatalogueCategory,
  getAdminCatalogueCategoryType,
  getProductTypesByCatalogueType,
  updateAdminCatalogueType,
  deleteAdminCatalogueType,
  updateAdminProductType,
  deleteAdminProductType,
  uploadFileUrl,
} from "../../../apis/apiEndPoints";
import { useTranslation } from "react-i18next";

function CatalogueCategory() {
  const { t } = useTranslation();
  const theme = useTheme();
  const mode = theme.palette.mode;
  const dispatch = useDispatch();
  const { loading } = useSelector((state) => state.config);

  const [rows, setRows] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 10,
  });

  const [openModal, setOpenModal] = useState(false);
  const [openEditModal, setOpenEditModal] = useState(false);
  const [openDeleteModal, setOpenDeleteModal] = useState(false);
  // crop modal removed; images are saved directly
  const [categoryTypes, setCategoryTypes] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  // Modal to show types & product types
  const [openTypesModal, setOpenTypesModal] = useState(false);
  const [typesLoading, setTypesLoading] = useState(false);
  const [selectedCategoryTypes, setSelectedCategoryTypes] = useState([]);
  // Delete confirmation for type and product type
  const [openDeleteTypeModal, setOpenDeleteTypeModal] = useState(false);
  const [deleteTypeItem, setDeleteTypeItem] = useState(null);
  const [openDeleteProductTypeModal, setOpenDeleteProductTypeModal] = useState(false);
  const [deleteProductTypeItem, setDeleteProductTypeItem] = useState(null);
  // Edit Type/ProductType modals
  const [openEditTypeModal, setOpenEditTypeModal] = useState(false);
  const [editingType, setEditingType] = useState(null);
  const [editTypeTitle, setEditTypeTitle] = useState("");

  const [editTypeImage, setEditTypeImage] = useState(null);
  const [editTypeImagePreview, setEditTypeImagePreview] = useState(null);

  const [openEditProductTypeModal, setOpenEditProductTypeModal] = useState(false);
  const [editingProductType, setEditingProductType] = useState(null);
  const [editProductTypeName, setEditProductTypeName] = useState("");

  // Fetch product types for a specific catalogue type id
  const fetchProductTypesByTypeId = useCallback(async (typeId) => {
    try {
      setTypesLoading(true);
      // use the api endpoint imported from apiEndPoints
      const res = await getProductTypesByCatalogueType(typeId);
      if (res && res.data) {
        return res.data.data || res.data;
      }
      return [];
    } catch (err) {
      console.error("Error fetching product types", err);
      return [];
    } finally {
      setTypesLoading(false);
    }
  }, []);

  // --- Types & Product Types Modal Handlers ---
  const handleOpenTypesModal = async (category) => {
    // category here is the category row, we want to fetch its types and product types
    try {
      setSelectedCategory(category);
      setOpenTypesModal(true);
      setTypesLoading(true);

      // fetch types for category (re-using existing API if available)
      // If categoryTypes is already loaded globally, filter it, otherwise call API
      let types = [];
      if (categoryTypes && categoryTypes.length > 0) {
        types = categoryTypes.filter((t) => t.categoryId === category.id || t.categoryId === category.categoryId);
      }

      // If no types found in local list, fall back to api call
      if (!types || types.length === 0) {
        const resp = await getAdminCatalogueCategoryType();
        types = (resp && resp.data && resp.data.data) ? resp.data.data.filter(t => t.categoryId === (category.id || category.categoryId)) : [];
      }

      // For each type, load product types (attach as productTypes array)
      const typesWithProductTypes = await Promise.all(
        types.map(async (type) => {
          const pts = await fetchProductTypesByTypeId(type.id);
          return { ...type, productTypes: pts };
        })
      );

      setSelectedCategoryTypes(typesWithProductTypes);
    } catch (err) {
      console.error("Failed to open types modal", err);
      setSelectedCategoryTypes([]);
    } finally {
      setTypesLoading(false);
    }
  };

  // --- Type & Product Type edit/delete handlers ---
  const handleEditType = (type) => {
    setEditingType(type);
    setEditTypeTitle(type.title || "");
    setOpenEditTypeModal(true);
  };

  const handleDeleteType = (type) => {
    // open UI confirmation modal instead of using window.confirm
    setDeleteTypeItem(type);
    setOpenDeleteTypeModal(true);
  };

  const confirmDeleteType = async () => {
    if (!deleteTypeItem) return;
    try {
      dispatch(setLoading(true));
      await deleteAdminCatalogueType(deleteTypeItem.id);
      dispatch(setAlert({ show: true, type: ALERT_TYPE.success, message: "Type deleted" }));
      // Refresh global caches/lists
      fetchCategoryTypes();
      fetchData();

      // Close the Types modal so the user can re-open it and see refreshed data
      handleCloseTypesModal();

      // Close the confirmation modal and clear selection
      setOpenDeleteTypeModal(false);
      setDeleteTypeItem(null);
    } catch (err) {
      dispatch(setAlert({ show: true, type: ALERT_TYPE.error, message: err.message || "Failed to delete type" }));
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleEditProductType = (pt) => {
    setEditingProductType(pt);
    setEditProductTypeName(pt.productType || pt.title || "");
    setOpenEditProductTypeModal(true);
  };

  const handleDeleteProductType = (pt) => {
    setDeleteProductTypeItem(pt);
    setOpenDeleteProductTypeModal(true);
  };

  const confirmDeleteProductType = async () => {
    if (!deleteProductTypeItem) return;
    try {
      dispatch(setLoading(true));
      await deleteAdminProductType(deleteProductTypeItem.id);
      dispatch(setAlert({ show: true, type: ALERT_TYPE.success, message: "Product type deleted" }));
      // Remove product type from the currently displayed types in the modal (if present)
      // Refresh global caches/lists
      fetchCategoryTypes();
      fetchData();

      // Close the Types modal so the user can re-open it and see refreshed data
      handleCloseTypesModal();

      // Close only the confirmation modal and clear selection
      setOpenDeleteProductTypeModal(false);
      setDeleteProductTypeItem(null);
    } catch (err) {
      dispatch(setAlert({ show: true, type: ALERT_TYPE.error, message: err.message || "Failed to delete product type" }));
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleSubmitEditType = async () => {
    if (!editingType) return;
    if (!editTypeTitle || editTypeTitle.trim() === "") {
      dispatch(setAlert({ show: true, type: ALERT_TYPE.error, message: "Type title is required" }));
      return;
    }
    try {
      dispatch(setLoading(true));
      const payload = { typeTitle: editTypeTitle.trim() };
      // If an image was selected via the edit modal, upload it first
      if (editTypeImage) {
        try {
         ;
          const uploadedUrl = await uploadImage(editTypeImage);
         
          if (uploadedUrl) payload.typeImage = uploadedUrl;
          
        } catch (e) {
          console.error('Failed to upload edit type image', e);
        }
      }
   
      await updateAdminCatalogueType(editingType.id, payload);
      dispatch(setAlert({ show: true, type: ALERT_TYPE.success, message: "Type updated" }));
      setOpenEditTypeModal(false);
      setEditingType(null);
      setEditTypeImage(null);
      setEditTypeImagePreview(null);
  // Refresh global caches/lists
  fetchCategoryTypes();
  fetchData();

  // Close the Types modal so user can re-open to see refreshed data
  handleCloseTypesModal();
    } catch (err) {
      dispatch(setAlert({ show: true, type: ALERT_TYPE.error, message: err.message || "Failed to update type" }));
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleSubmitEditProductType = async () => {
    if (!editingProductType) return;
    if (!editProductTypeName || editProductTypeName.trim() === "") {
      dispatch(setAlert({ show: true, type: ALERT_TYPE.error, message: "Product type is required" }));
      return;
    }
    try {
      dispatch(setLoading(true));
      await updateAdminProductType(editingProductType.id, { productType: editProductTypeName.trim() });
      dispatch(setAlert({ show: true, type: ALERT_TYPE.success, message: "Product type updated" }));
      setOpenEditProductTypeModal(false);
      setEditingProductType(null);
  // Refresh global caches/lists
  fetchCategoryTypes();
  fetchData();

  // Close the Types modal so user can re-open to see refreshed data
  handleCloseTypesModal();
    } catch (err) {
      dispatch(setAlert({ show: true, type: ALERT_TYPE.error, message: err.message || "Failed to update product type" }));
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleCloseTypesModal = () => {
    setOpenTypesModal(false);
    setSelectedCategory(null);
    setSelectedCategoryTypes([]);
  };

  // crop functionality removed — no crop state required
  const [imageUploadProgress, setImageUploadProgress] = useState({
    category: 0,
    type: 0,
  });
  // Form states for Create
  const [formData, setFormData] = useState({
    categoryName: "",
    categoryType: "",
    categoryId: "",
    categoryImage: null,
    categoryImagePreview: null,
    typeImage: null,
    typeImagePreview: null,
    productType: "",
  });

  // Form states for Edit
  const [editFormData, setEditFormData] = useState({
    categoryName: "",
    categoryImage: null,
    categoryImagePreview: null,
    status: true,
  });

  const fetchData = useCallback(async () => {
    try {
      dispatch(setLoading(true));
      const response = await getAllAdminCatalogueCategory();
      const formattedRows = response.data.data.map((item) => ({
        id: item.id,
        categoryId: item.id,
        categoryName: item.title,
        status: item.isActive,
        image: item.image,
        createdAt: item.createdAt,
        types: item.types,
      }));
      setRows(formattedRows);
    } catch (err) {
      dispatch(
        setAlert({
          show: true,
          type: ALERT_TYPE.error,
          message: err.message || "Failed to fetch categories",
        })
      );
    } finally {
      dispatch(setLoading(false));
    }
  }, [dispatch]);

  const fetchCategoryTypes = useCallback(async () => {
    try {
      dispatch(setLoading(true));
      const response = await getAdminCatalogueCategoryType();
      setCategoryTypes(response.data.data);
    } catch (err) {
      dispatch(
        setAlert({
          show: true,
          type: ALERT_TYPE.error,
          message: "Failed to fetch category types",
        })
      );
    } finally {
      dispatch(setLoading(false));
    }
  }, [dispatch]);

  const filteredRows = rows.filter((row) =>
    Object.values(row).some(
      (value) =>
        value &&
        value.toString().toLowerCase().includes(searchQuery.toLowerCase())
    )
  );

  const paginatedRows = filteredRows.slice(
    paginationModel.page * paginationModel.pageSize,
    (paginationModel.page + 1) * paginationModel.pageSize
  );

  // crop handlers removed

  // --- Image Upload Handlers (no cropping) ---
  const handleCategoryImageFile = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      if (openEditModal) {
        setEditFormData((prev) => ({
          ...prev,
          categoryImage: file,
          categoryImagePreview: reader.result,
        }));
      } else {
        setFormData((prev) => ({
          ...prev,
          categoryImage: file,
          categoryImagePreview: reader.result,
        }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleTypeImageFile = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData((prev) => ({
        ...prev,
        typeImage: file,
        typeImagePreview: reader.result,
      }));
    };
    reader.readAsDataURL(file);
  };

  // legacy crop-triggering handlers removed

  // Replace your current uploadImage function with this:
  const uploadImage = async (file) => {
    if (!file) return null;

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folderName", "catalogue_categories");

      const response = await uploadFileUrl(formData);

      // Handle the actual nested response structure
      if (!response?.data?.data?.[0]?.url) {
        console.error("Invalid response structure:", response);
        throw new Error("Server returned unexpected response format");
      }

      // Return either the CDN URL or S3 URL
      return response.data.data[0].url;
      // OR if you prefer S3 URL:
      // return response.data.data[0].s3Url;
    } catch (err) {
      console.error("Upload error details:", {
        error: err,
        response: err.response?.data,
      });
      throw new Error(`Image upload failed: ${err.message}`);
    }
  };

  // --- Modal Handlers ---
  const handleClickOpen = () => {
    setOpenModal(true);
  };

  const handleClose = () => {
    setOpenModal(false);
    setFormData({
      categoryName: "",
      categoryId: "",
      categoryImage: null,
      categoryImagePreview: null,
      typeImage: null,
      typeImagePreview: null,
    });
  };

  const handleEditOpen = (category) => {
    setSelectedCategory(category);
    setEditFormData({
      categoryName: category.categoryName,
      categoryImage: null,
      categoryImagePreview: category.image,
      status: category.status,
    });
    setOpenEditModal(true);
  };

  const handleEditClose = () => {
    setOpenEditModal(false);
    setSelectedCategory(null);
    setEditFormData({
      categoryName: "",
      categoryImage: null,
      categoryImagePreview: null,
      status: true,
    });
  };

  const handleDeleteOpen = (categoryId) => {
    setDeleteId(categoryId);
    setOpenDeleteModal(true);
  };

  const handleDeleteClose = () => {
    setOpenDeleteModal(false);
    setDeleteId(null);
  };

  // --- CRUD Operations ---
  const handleCreate = async () => {
    try {
      // Validation checks
      if (!formData.categoryName || !formData.categoryType) {
        dispatch(
          setAlert({
            show: true,
            type: ALERT_TYPE.error,
            message: "Category name and type are required",
          })
        );
        return;
      }

      // if (!formData.categoryImage || !formData.typeImage) {
      //   dispatch(
      //     setAlert({
      //       show: true,
      //       type: ALERT_TYPE.error,
      //       message: "Both images are required",
      //     })
      //   );
      //   return;
      // }

      dispatch(setLoading(true));

      // Upload both images
      // const [categoryImageUrl, typeImageUrl] = await Promise.all([
      //   uploadImage(formData.categoryImage).catch((e) => {
      //     console.error("Category image upload failed:", e);
      //     return null;
      //   }),
      //   uploadImage(formData.typeImage).catch((e) => {
      //     console.error("Type image upload failed:", e);
      //     return null;
      //   }),
      // ]);

      // if (!categoryImageUrl || !typeImageUrl) {
      //   throw new Error("Failed to upload one or more images");
      // }

      // Create payload with all required fields
      const payload = {
        categoryName: formData.categoryName,
        categoryType: formData.categoryType, // Required by API
        isActive: true,
        productType: formData.productType && formData.productType.trim() ? formData.productType.trim() : undefined,
      };
console.log("Create Payload:", payload);
      const response = await createAdminCatalogueCategory(payload);

      if (response.error) {
        throw new Error(response.message || "Category creation failed");
      }

      dispatch(
        setAlert({
          show: true,
          type: ALERT_TYPE.success,
          message: "Category created successfully",
        })
      );

      handleClose();
      fetchData();
    } catch (err) {
      console.error("Creation Error:", err);
      dispatch(
        setAlert({
          show: true,
          type: ALERT_TYPE.error,
          message: err.message || "Failed to create category",
        })
      );
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleUpdate = async () => {
    try {
      if (!editFormData.categoryName) {
        dispatch(
          setAlert({
            show: true,
            type: ALERT_TYPE.error,
            message: "Category name is required",
          })
        );
        return;
      }

      dispatch(setLoading(true));

      // Prepare payload
      const payload = {
        categoryName: editFormData.categoryName.trim(),
        isActive: editFormData.status,
      };

      // Only include image if changed
      if (editFormData.categoryImage) {
        const uploadedUrl = await uploadImage(editFormData.categoryImage);
        if (uploadedUrl) {
          payload.categoryImage = uploadedUrl;
        }
      }

      const response = await updateAdminCatalogueCategory(
        selectedCategory.categoryId,
        payload
      );

      // Check if the update was acknowledged by the server
      if (!response || response.error) {
        throw new Error(response?.message || "Update failed");
      }

      // Success - regardless of whether response contains updated data
      dispatch(
        setAlert({
          show: true,
          type: ALERT_TYPE.success,
          message: "Category updated successfully",
        })
      );

      // Force refresh from server
      await fetchData();

      handleEditClose();
    } catch (err) {
      console.error("Update failed:", err);
      dispatch(
        setAlert({
          show: true,
          type: ALERT_TYPE.error,
          message: err.message || "Failed to update category",
        })
      );
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleDelete = async () => {
    try {
      dispatch(setLoading(true));
      await deleteAdminCatalogueCategory(deleteId);

      dispatch(
        setAlert({
          show: true,
          type: ALERT_TYPE.success,
          message: "Category deleted successfully",
        })
      );

      handleDeleteClose();
      fetchData();
    } catch (err) {
      dispatch(
        setAlert({
          show: true,
          type: ALERT_TYPE.error,
          message: err.message || "Failed to delete category",
        })
      );
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleStatusToggle = async (categoryId, currentStatus) => {
    try {
      dispatch(setLoading(true));
      const payload = {
        isActive: !currentStatus,
      };
      await updateAdminCatalogueCategory(categoryId, payload);
      fetchData();
      dispatch(
        setAlert({
          show: true,
          type: ALERT_TYPE.success,
          message: "Category status updated successfully",
        })
      );
    } catch (err) {
      dispatch(
        setAlert({
          show: true,
          type: ALERT_TYPE.error,
          message:
            "Failed to update status: " + (err.message || "Unknown error"),
        })
      );
    } finally {
      dispatch(setLoading(false));
    }
  };

  useEffect(() => {
    fetchData();
    fetchCategoryTypes();
  }, [fetchData, fetchCategoryTypes]);

  const columns = [
    {
      field: "categoryName",
      headerName: t("admin_catalogue_category.category_name"),
      flex: 1,
    },
    {
      field: "status",
      headerName: t("admin_catalogue_category.status"),
      flex: 1,
      renderCell: (params) => {
        return (
          <Box sx={{ display: "flex", alignItems: "center" }}>
            <IOSSwitch
              checked={params.row.status}
              onChange={() =>
                handleStatusToggle(params.row.categoryId, params.row.status)
              }
            />
          </Box>
        );
      },
    },
    {
      field: "action",
      headerName: t("admin_catalogue_category.action"),
      flex: 1,
      renderCell: (params) => (
        <Box sx={{ display: "flex", gap: 2 }}>
          <Edit2
            style={{ cursor: "pointer" }}
            onClick={() => handleEditOpen(params.row)}
          />
         
          <Trash
            style={{ cursor: "pointer" }}
            onClick={() => handleDeleteOpen(params.row.categoryId)}
          />
           <Button
            variant="outlined"
            size="small"
            onClick={() => handleOpenTypesModal(params.row)}
          >
            {t("admin_catalogue_category.view_types")}
          </Button>
        </Box>
      ),
    },
  ];

  if (loading) {
    return <AdListSkeleton />;
  }

  return (
    <Box sx={{ color: theme.palette.text.primary, minHeight: "100vh" }}>
      <MuiTypography variant="h1" sx={{ fontWeight: 500, lineHeight: 1.6 }}>
        {t("admin_catalogue_category.title")}
      </MuiTypography>

      <Box
        sx={{
          display: "flex",
          justifyContent: "end",
          alignItems: "center",
          borderRadius: 5,
        }}
      >
        <Box
          sx={{
            m: 2,
            display: "flex",
            alignItems: "center",
            border: "1px solid",
            borderColor:
              mode === "dark"
                ? theme.palette.grey[700]
                : theme.palette.grey[200],
            borderRadius: 5,
            px: 2,
            height: 40,
            backgroundColor:
              mode === "dark" ? theme.palette.grey[900] : theme.palette.grey,
            width: "40%",
          }}
        >
          <SearchNormal1
            size={18}
            style={{ marginRight: 8, color: colors.grey500 }}
          />
          <InputBase
            placeholder={t(
              "admin_catalogue_category.search_catalogue_categories"
            )}
            fullWidth
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            sx={{ color: mode === "dark" ? colors.white : colors.black }}
          />
        </Box>
        <Button
          variant="contained"
          sx={{ height: 40, fontWeight: 600, borderRadius: 3 }}
          onClick={handleClickOpen}
        >
          {t("admin_catalogue_category.create_product")}
        </Button>
      </Box>

      <Table
        columns={columns}
        // Pass the full filtered row set to DataGrid when using client-side pagination
        // so the grid can compute the correct "of" total. Previously only the
        // current page slice was passed which could cause the footer to show 0 of 0.
        rows={filteredRows}
        paginationModel={paginationModel}
        setPaginationModel={setPaginationModel}
        totalRecords={filteredRows.length}
        paginationMode="client"
        sx={{
          [`& .${gridClasses.columnHeader}`]: {
            backgroundColor: "#709A1C",
            color: "#ffffff",
            fontWeight: "bold",
          },
        }}
      />

      {/* Create Modal */}
      <Dialog
        open={openModal}
        onClose={handleClose}
        fullWidth
        maxWidth="sm"
        PaperProps={{ sx: { borderRadius: 2, minHeight: 300 } }}
      >
        <DialogTitle
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            pb: 2,
          }}
        >
          <Typography variant="h6" component="div" sx={{ fontWeight: 600 }}>
            {t("admin_catalogue_category.create_new_category")}
          </Typography>
          <IconButton onClick={handleClose} size="small">
            <Close size={20} />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ p: 5 }}>
          <FormField
            label={t("admin_catalogue_category.category_name")}
            required
            input={
              <FormControl fullWidth>
                <Select
                  value={formData.categoryId}
                  onChange={(e) => {
                    const selectedId = e.target.value;
                    const category = rows.find((r) => r.categoryId === selectedId) || rows.find((r) => r.id === selectedId);
                    setFormData((prev) => ({
                      ...prev,
                      categoryId: selectedId,
                      categoryName: category ? category.categoryName : "",
                      // Reset type when category changes
                      categoryType: "",
                    }));
                  }}
                  displayEmpty
                  sx={{
                    borderRadius: 1,
                    backgroundColor: mode === "dark" ? "#333" : "#fff",
                  }}
                >
                  <MenuItem value="" disabled>
                    <span>{t("admin_catalogue_category.select_category")}</span>
                  </MenuItem>
                  {rows.map((cat) => (
                    <MenuItem key={cat.categoryId} value={cat.categoryId}>
                      {cat.categoryName}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            }
          />
          <FormField
            label={t("admin_catalogue_category.category_type")}
            required
            sx={{ mt: 2 }}
            input={
              <FormControl fullWidth>
                <Select
                  value={formData.categoryType}
                  onChange={(e) =>
                    setFormData({ ...formData, categoryType: e.target.value })
                  }
                  displayEmpty
                  sx={{
                    borderRadius: 1,
                    backgroundColor: mode === "dark" ? "#333" : "#fff",
                  }}
                >
                  <MenuItem value="" disabled>
                    <span>
                      {t("admin_catalogue_category.select_category_type")}
                    </span>
                  </MenuItem>
                  {(rows.find((r) => r.categoryId === formData.categoryId)?.types || []).map((type) => (
                    <MenuItem key={type.id} value={type.title}>
                      {type.title}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            }
          />
              {/* Product type (single) input */}
          <FormField
            label={t("admin_catalogue_category.product_type")}
            sx={{ mt: 2 }}
            input={
              <TextField
                fullWidth
                size="small"
                placeholder={t('admin_catalogue_category.input_product_type')}
                value={formData.productType}
                onChange={(e) => setFormData({ ...formData, productType: e.target.value })}
              />
            }
          />
       
      
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={handleClose} variant="outlined">
            {t("admin_catalogue_category.cancel")}
          </Button>
          <Button onClick={handleCreate} variant="contained">
            {t("admin_catalogue_category.submit")}
          </Button>
        </DialogActions>
      </Dialog>
      {/* Edit Type Modal */}
      <Dialog open={openEditTypeModal} onClose={() => setOpenEditTypeModal(false)} fullWidth maxWidth="sm">
        <DialogTitle>
          <Typography variant="h6">{t('admin_catalogue_category.edit_subcategory')}</Typography>
        </DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label={t('admin_catalogue_category.edit_subcategory_title')}
            value={editTypeTitle}
            onChange={(e) => setEditTypeTitle(e.target.value)}
            sx={{ mt: 1 }}
          />
          <Box sx={{ mt: 2 }}>
            <Typography variant="body2" color="text.secondary" gutterBottom>{t('admin_catalogue_category.subcategory_image')}</Typography>
            {/* Current preview from editingType or newly selected image */}
            {editTypeImagePreview ? (
              <Box mb={1}>
                <img src={editTypeImagePreview} alt="Type preview" style={{ maxWidth: '100%', maxHeight: 160, borderRadius: 6, border: '1px solid #eee' }} />
              </Box>
            ) : editingType && editingType.image ? (
              <Box mb={1}>
                <img src={editingType.image} alt="Current type" style={{ maxWidth: '100%', maxHeight: 160, borderRadius: 6, border: '1px solid #eee' }} />
              </Box>
            ) : null}

            <input
              accept="image/*"
              id="edit-type-image-upload"
              type="file"
              style={{ display: 'none' }}
              onChange={(e) => {
                const file = e.target.files[0];
                if (file) {
                  const reader = new FileReader();
                  reader.onloadend = () => {
                    setEditTypeImage(file);
                    setEditTypeImagePreview(reader.result);
                  };
                  reader.readAsDataURL(file);
                }
                e.target.value = '';
              }}
            />
            <label htmlFor="edit-type-image-upload">
              <Button variant="outlined" component="span" sx={{ mt: 1 }}>{t('admin_catalogue_category.replace_image')}</Button>
            </label>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => { setOpenEditTypeModal(false); setEditTypeImage(null); setEditTypeImagePreview(null); }}>{t('cancel')}</Button>
          <Button onClick={handleSubmitEditType} variant="contained">{t('save')}</Button>
        </DialogActions>
      </Dialog>

      {/* Edit Product Type Modal */}
      <Dialog open={openEditProductTypeModal} onClose={() => setOpenEditProductTypeModal(false)} fullWidth maxWidth="sm">
        <DialogTitle>
          <Typography variant="h6">{t('admin_catalogue_category.edit_product_type')}</Typography>
        </DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label={t('admin_catalogue_category.edit_product_type_title')}
            value={editProductTypeName}
            onChange={(e) => setEditProductTypeName(e.target.value)}
            sx={{ mt: 1 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenEditProductTypeModal(false)}>{t('cancel')}</Button>
          <Button onClick={handleSubmitEditProductType} variant="contained">{t('save')}</Button>
        </DialogActions>
      </Dialog>

      {/* Edit Modal */}
      <Dialog
        open={openEditModal}
        onClose={handleEditClose}
        fullWidth
        maxWidth="sm"
        PaperProps={{ sx: { borderRadius: 2, minHeight: 300 } }}
      >
        <DialogTitle
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            pb: 2,
          }}
        >
          <Typography variant="h6" component="div" sx={{ fontWeight: 600 }}>
            {t("admin_catalogue_category.edit_category")}
          </Typography>
          <IconButton onClick={handleEditClose} size="small">
            <Close size={20} />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ p: 5 }}>
          <FormField
            label={t("admin_catalogue_category.category_name")}
            required
            input={
              <TextField
                fullWidth
                name="categoryName"
                placeholder="Input Category name"
                variant="outlined"
                size="medium"
                value={editFormData.categoryName}
                onChange={(e) =>
                  setEditFormData({
                    ...editFormData,
                    categoryName: e.target.value,
                  })
                }
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 1,
                    backgroundColor: mode === "dark" ? "#333" : "#fff",
                  },
                }}
              />
            }
          />
          <FormField
            label={t("admin_catalogue_category.catelogue_category_image")}
            sx={{ mt: 2 }}
            input={
              <Box>
                {/* Current Image Display */}
                {selectedCategory?.image && !editFormData.categoryImage && (
                  <Box mb={2}>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      gutterBottom
                    >
                      {t("admin_catalogue_category.current_image")}:
                    </Typography>
                    <img
                      src={selectedCategory.image}
                      alt="Current Category"
                      style={{
                        maxWidth: "100%",
                        maxHeight: "200px",
                        borderRadius: "4px",
                        border: "1px solid #eee",
                      }}
                    />
                  </Box>
                )}

                {/* Image Upload with Crop */}
                <input
                  accept="image/*"
                  id="edit-category-image-upload"
                  type="file"
                  style={{ display: "none" }}
                  onChange={(e) => {
                    const file = e.target.files[0];
                    if (file) {
                      handleCategoryImageFile(file);
                    }
                    e.target.value = "";
                  }}
                />
                <label htmlFor="edit-category-image-upload">
                  <Button variant="outlined" component="span" sx={{ mb: 2 }}>
                    {editFormData.categoryImage
                      ? t("admin_catalogue_category.replace_image")
                      : t("admin_catalogue_category.upload_new_image")}
                  </Button>
                </label>

                {/* New Image Preview */}
                {editFormData.categoryImagePreview && (
                  <Box mt={2}>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      gutterBottom
                    >
                      {t("admin_catalogue_category.new_image_preview")} :
                    </Typography>
                    <Box position="relative" display="inline-block">
                      <img
                        src={editFormData.categoryImagePreview}
                        alt="New Preview"
                        style={{
                          maxWidth: "100%",
                          maxHeight: "200px",
                          borderRadius: "4px",
                          border: "1px solid #eee",
                        }}
                      />
                    </Box>
                  </Box>
                )}

                {/* Upload Progress */}
                {imageUploadProgress.category > 0 && (
                  <Box mt={1}>
                    <LinearProgress
                      variant="determinate"
                      value={imageUploadProgress.category}
                    />
                    <Typography variant="caption">
                      {t("admin_catalogue_category.uploading")}:{" "}
                      {imageUploadProgress.category}%
                    </Typography>
                  </Box>
                )}
              </Box>
            }
          />
          <FormField
            label={t("admin_catalogue_category.status")}
            input={
              <Box sx={{ display: "flex", alignItems: "center" }}>
                <IOSSwitch
                  checked={editFormData.status}
                  onChange={(e) =>
                    setEditFormData({
                      ...editFormData,
                      status: e.target.checked,
                    })
                  }
                />
                <Typography sx={{ ml: 2 }}>
                  {editFormData.status
                    ? t("admin_catalogue_category.active")
                    : t("admin_catalogue_category.inactive")}
                </Typography>
              </Box>
            }
          />
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={handleEditClose} variant="outlined">
            {t("admin_catalogue_category.cancel")}
          </Button>
          <Button onClick={handleUpdate} variant="contained">
            {t("admin_catalogue_category.submit")}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <Dialog
        open={openDeleteModal}
        onClose={handleDeleteClose}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: 2 } }}
      >
        <DialogTitle>
          <Typography variant="h6" component="div" sx={{ fontWeight: 600 }}>
            {t("admin_catalogue_category.confirm_delete")}
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Typography>{t("admin_catalogue_category.are_you_sure")}</Typography>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={handleDeleteClose} variant="outlined">
            {t("admin_catalogue_category.cancel")}
          </Button>
          <Button
            onClick={handleDelete}
            variant="contained"
            sx={{
              backgroundColor: "#719C40",
              color: "#fff",
              '&:hover': { backgroundColor: '#5f8736' },
            }}
          >
            {t("admin_catalogue_category.delete")}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Type Confirmation Modal (UI) */}
      <Dialog
        open={openDeleteTypeModal}
        onClose={() => { setOpenDeleteTypeModal(false); setDeleteTypeItem(null); }}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: 2 } }}
      >
        <DialogTitle>
          <Typography variant="h6" component="div" sx={{ fontWeight: 600 }}>
            {t('admin_catalogue_category.confirm_delete_type')}
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Typography>
            {t('admin_catalogue_category.delete_type_warning')}
          </Typography>
          {deleteTypeItem && (
            <Box sx={{ mt: 2 }}>
              <Typography sx={{ fontWeight: 500 }}>{deleteTypeItem.title}</Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={() => { setOpenDeleteTypeModal(false); setDeleteTypeItem(null); }} variant="outlined">
            {t('cancel')}
          </Button>
          <Button
            onClick={confirmDeleteType}
            variant="contained"
            sx={{
              backgroundColor: "#719C40",
              color: "#fff",
              '&:hover': { backgroundColor: '#5f8736' },
            }}
          >
            {t('delete')}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Product Type Confirmation Modal (UI) */}
      <Dialog
        open={openDeleteProductTypeModal}
        onClose={() => { setOpenDeleteProductTypeModal(false); setDeleteProductTypeItem(null); }}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: 2 } }}
      >
        <DialogTitle>
          <Typography variant="h6" component="div" sx={{ fontWeight: 600 }}>
            {t('admin_catalogue_category.confirm_delete_product_type')}
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Typography>
            {t('admin_catalogue_category.delete_product_type_warning')}
          </Typography>
          {deleteProductTypeItem && (
            <Box sx={{ mt: 2 }}>
              <Typography sx={{ fontWeight: 500 }}>{deleteProductTypeItem.productType || deleteProductTypeItem.title || deleteProductTypeItem.name}</Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={() => { setOpenDeleteProductTypeModal(false); setDeleteProductTypeItem(null); }} variant="outlined">
            {t('cancel')}
          </Button>
          <Button
            onClick={confirmDeleteProductType}
            variant="contained"
            sx={{
              backgroundColor: "#719C40",
              color: "#fff",
              '&:hover': { backgroundColor: '#5f8736' },
            }}
          >
            {t('delete')}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Crop functionality removed — images are saved directly without cropping */}
      {/* Types & Product Types Modal */}
      <Dialog open={openTypesModal} onClose={handleCloseTypesModal} fullWidth maxWidth="sm" PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 1 }}>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              {t("admin_catalogue_category.types_for")} {selectedCategory ? selectedCategory.categoryName || selectedCategory.title : ""}
            </Typography>
          </Box>
          <Button onClick={handleCloseTypesModal} size="small" sx={{ minWidth: 0, p: 0.5 }}>
            <Close fontSize="small" />
          </Button>
        </DialogTitle>
        <DialogContent dividers sx={{ bgcolor: 'background.default', p: 3 }}>
          {typesLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 120 }}>
              <CircularProgress />
            </Box>
          ) : selectedCategoryTypes && selectedCategoryTypes.length > 0 ? (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              {selectedCategoryTypes.map((type) => (
                <Paper key={type.id} elevation={2} sx={{ p: 2.5, borderRadius: 2, bgcolor: 'background.paper', boxShadow: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    {type.image ? (
                      <img src={type.image} style={{ width: 56, height: 56, objectFit: 'cover', borderRadius: 2, border: '1px solid #eee' }} alt={type.title} />
                    ) : (
                      <Box sx={{ width: 56, height: 56, bgcolor: 'grey.200', borderRadius: 2, border: '1px solid #eee' }} />
                    )}
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{type.title}</Typography>
                      {/* <Typography variant="caption" color={type.isActive ? 'success.main' : 'text.secondary'} sx={{ fontWeight: 500 }}>
                        {type.isActive ? t('active') : t('inactive')}
                      </Typography> */}

                      
                    </Box>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Button size="small" variant="outlined" onClick={() => handleEditType(type)} sx={{ minWidth: 32 }}>{t('edit')}</Button>
                      <Button size="small" variant="outlined" color="error" onClick={() => handleDeleteType(type)} sx={{ minWidth: 32 }}>{t('delete')}</Button>
                    </Box>
                  </Box>
                  <Box sx={{ mt: 2, pl: 7 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 500, mb: 1 }}>{t('admin_catalogue_category.product_types')}</Typography>
                    {type.productTypes && type.productTypes.length > 0 ? (
                      <Box sx={{ bgcolor: 'background.default', borderRadius: 1, p: 0 }}>
                        {type.productTypes.map((pt) => (
                          <Box
                            key={pt.id}
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              py: 1,
                              px: 0,
                              '&:not(:last-of-type)': { borderBottom: 1, borderColor: 'divider' },
                            }}
                          >
                            <Typography sx={{ fontSize: 15, color: 'text.primary', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', pr: 2 }}>
                              {pt.productType || pt.title || pt.name}
                            </Typography>
                            <Box sx={{ display: 'flex', gap: 1 }}>
                              <Button size="small" variant="outlined" onClick={() => handleEditProductType(pt)} sx={{ minWidth: 64, px: 1 }}>{t('edit')}</Button>
                              <Button size="small" variant="outlined" color="error" onClick={() => handleDeleteProductType(pt)} sx={{ minWidth: 64, px: 1 }}>{t('delete')}</Button>
                            </Box>
                          </Box>
                        ))}
                      </Box>
                    ) : (
                      <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>{t('admin_catalogue_category.no_product_types_found')}</Typography>
                    )}
                  </Box>
                </Paper>
              ))}
            </Box>
          ) : (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 120 }}>
              <Typography variant="body2" color="text.secondary">{t('admin_catalogue_category.no_types_for_category')}</Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2, bgcolor: 'background.default' }}>
          <Button onClick={handleCloseTypesModal} variant="outlined" sx={{ minWidth: 100 }}>{t('close')}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default CatalogueCategory;
