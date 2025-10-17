import { useState, useEffect } from "react";
import { useMemo } from "react";
import {
  Box,
  Typography,
  Grid,
  Chip,
  Rating,
  Paper,
  Divider,
  Stack,
  IconButton,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { ShoppingCart as ShoppingCartIcon } from "@mui/icons-material";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import './SingleCatalogue.css';
import { Swiper, SwiperSlide } from "swiper/react";
import { Mousewheel, FreeMode } from "swiper/modules";
import "swiper/css";
import "swiper/css/free-mode";
import { getSingleCatalogue, getCatalogueReviews } from "../../../apis/apiEndPoints";
import AdListSkeleton from "../../../components/skeleton/AdListSkeleton";
import { useDispatch } from "react-redux";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router-dom";
import { setAlert } from "../../../redux/configSlice";
import { ALERT_TYPE } from "../../../utils/constants/config";
import CatalogueTabsAndSearch from "../../../components/catalogue/CatalogueTabsAndSearch";
import {  addCatalogueItem } from "../../../redux/itemSlice"; // ✅ import addToCart action
import { submitCatalogueRating } from "../../../apis/apiEndPoints";


// placeholder when no images are available
const PLACEHOLDER_IMAGE = "https://via.placeholder.com/800x600?text=No+Image";

const SingleCatalogue = () => {
  const { id } = useParams();
  const theme = useTheme();
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [images, setImages] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(false);
  const [catalogueDetails, setCatalogueDetails] = useState({});
  const [userRating, setUserRating] = useState(0);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewDescription, setReviewDescription] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewsOpen, setReviewsOpen] = useState(false);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviews, setReviews] = useState([]);
  

  // image navigation helpers
  const nextImage = () => setCurrentImageIndex((prev) => (prev + 1) % images.length);
  const prevImage = () => setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  const selectImage = (index) => setCurrentImageIndex(index);

  // helper to normalize image URLs coming from the API
  const normalizeImageUrl = (url) => {
    if (!url) return PLACEHOLDER_IMAGE;

    // if already absolute (starts with http) return as-is
    if (/^https?:\/\//i.test(url)) {
      // fix accidental duplicated host strings
      return url.replace(/https?:\/\/(https?:\/\/)/i, "https://").replace(/https:\/\/https:\/\//i, "https://");
    }

    // some imageUrl values are like "204/image_...jpg" so prefix the uploads host
    const uploadsHost = "https://useruploads-development.buildeezy.com/";
    return uploadsHost + url.replace(/^\//, "");
  };

  // derive images from fetched catalogue details
  useEffect(() => {
    const imgs = (catalogueDetails?.catalogueImages || catalogueDetails?.images || [])
      .map((it) => it?.imageUrl)
      .filter(Boolean)
      .map(normalizeImageUrl);

    if (imgs.length === 0) {
      setImages([PLACEHOLDER_IMAGE]);
      setCurrentImageIndex(0);
      return;
    }

    setImages(imgs);
    setCurrentImageIndex(0);
  }, [catalogueDetails]);

  // compute whether the catalogue is "new" (created within last 2 days)
  const isNew = useMemo(() => {
    const created = catalogueDetails?.createdAt;
    if (!created) return false;
    try {
      const createdDate = new Date(created);
      const now = new Date();
      const diffMs = now - createdDate;
      const diffDays = diffMs / (1000 * 60 * 60 * 24);
      return diffDays <= 2;
    } catch (e) {
      return false;
    }
  }, [catalogueDetails?.createdAt]);

  // ✅ Fetch catalogue details
  useEffect(() => {
    async function singleCatalogueList() {
      try {
        setLoading(true);
        const response = await getSingleCatalogue(id);
        console.log("Single catalogue response:", response.data.catalogue);
        setCatalogueDetails(response?.data?.catalogue);
        setLoading(false);
      } catch (error) {
        dispatch(
          setAlert({
            show: true,
            type: ALERT_TYPE.error,
            message: error?.message || "Failed to load catalogue",
          })
        );
        setLoading(false);
      }
    }
    singleCatalogueList();
  }, [id, dispatch]);

  // ✅ Add to cart handler
  const handleAddToCart = async () => {
  if (!catalogueDetails?.id) return;

  const payload = {
    catalogueId: catalogueDetails.id,
    quantity: 1,
  };

  try {
    const resultAction = await dispatch(addCatalogueItem(payload));
    if (addCatalogueItem.fulfilled.match(resultAction)) {
      // success handling, show success alert, update UI, etc.
      dispatch(
        setAlert({
          show: true,
          type: ALERT_TYPE.success,
          message: resultAction.payload?.message || "Item added to cart successfully!",
        })
      );
    } else {
      // handle rejected state
      throw new Error(resultAction.payload || "Failed to add item to cart");
    }
  } catch (error) {
    dispatch(
      setAlert({
        show: true,
        type: ALERT_TYPE.error,
        message: error.message || "Failed to add item to cart",
      })
    );
  }
};

  const handleGoToCart = () => {
    navigate("/catalogue/checkout");
  };

  if (loading) return <AdListSkeleton />;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <CatalogueTabsAndSearch catalogueDetails={catalogueDetails} page={`/single-catalogue`} />
        <Button
          variant="outlined"
          color="primary"
          startIcon={<ShoppingCartIcon />}
          onClick={handleGoToCart}
          sx={{
            borderRadius: "8px",
            px: 2,
            fontWeight: 500,
            fontSize: "12px",
            minHeight: "2.5rem",
            ml: 2,
          }}
        >
          {t("catalogue.go_to_cart") || "Go to cart"}
        </Button>
      </Box>
      <Box maxWidth="xl" sx={{ py: { xs: 2, md: 4 } }}>
        <Grid container spacing={3}>
          {/* Left: Image Column */}
          <Grid item xs={12} md={6}>
            <Stack spacing={2}>
              <Box sx={{ width: '100%', borderRadius: 2, overflow: 'hidden' }}>
                <img
                  src={images[currentImageIndex] || PLACEHOLDER_IMAGE}
                  alt="Product"
                  style={{ width: '100%', height: 420, objectFit: 'cover', borderRadius: 8 }}
                />
              </Box>

              <Swiper modules={[Mousewheel, FreeMode]} spaceBetween={10} slidesPerView={6} freeMode mousewheel>
                {images.map((img, index) => (
                  <SwiperSlide key={index} style={{ width: 80 }}>
                    <Box
                      onClick={() => selectImage(index)}
                      sx={{
                        border: index === currentImageIndex ? '2px solid #1976d2' : '1px solid #e0e0e0',
                        borderRadius: 1,
                        overflow: 'hidden',
                        cursor: 'pointer',
                      }}
                    >
                      <img src={img} alt={`thumb-${index}`} style={{ width: '100%', height: 60, objectFit: 'cover' }} />
                    </Box>
                  </SwiperSlide>
                ))}
              </Swiper>
            </Stack>
          </Grid>

          {/* Right: Details Column */}
          <Grid item xs={12} md={6}>
            <Stack spacing={2}>
              <Box sx={{ display: '', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                 <div style={{display:"flex",justifyContent:"space-between"}}>
                   <Typography variant="h4" fontWeight={700}>
                    {catalogueDetails?.productname}
                  </Typography>
                  <Box className="single-catalogue-chips">
                    <div className="chip-type">{catalogueDetails?.typeName}</div>
                    <div className={`chip-new ${isNew ? '' : 'hidden'}`}>
                      <span className="chip-new-dot" />
                      <span>{t('New') || 'New'}</span>
                    </div>
                  </Box>
                 </div>
                  <Typography color="text.secondary" sx={{ mt: 1 }}>
                    {catalogueDetails?.description}
                  </Typography>
                </Box>

               
              </Box>

              <Divider />

              <Grid container spacing={2} sx={{ alignItems: 'center' }}>
                <Grid item xs={6}>
                  <Typography variant="subtitle2">Type</Typography>
                  <Typography>{catalogueDetails?.typeName || catalogueDetails?.type?.title}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="subtitle2">Category</Typography>
                  <Typography>{catalogueDetails?.categoryName || catalogueDetails?.category?.title}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="subtitle2">Vendor</Typography>
                  <Typography>{`${catalogueDetails?.user?.firstName || ''} ${catalogueDetails?.user?.lastName || ''}`.trim()}</Typography>
                </Grid>
                <Grid item xs={6}>
                 
                  <Box sx={{ display: 'flex',flexDirection:"column" }}>
                  <div style={{display:"flex",justifyItems:"center",alignContent:"center",gap:1}}>
                     <Rating value={Number(catalogueDetails?.averageRating || catalogueDetails?.averageRatings || 0)} precision={0.1} readOnly />
                      <Typography variant="subtitle">{Number(catalogueDetails?.averageRating || catalogueDetails?.averageRatings || 0)}</Typography>
                    </div> 
                    <Typography variant="body2">{catalogueDetails?.reviewCount || catalogueDetails?.totalRatings || 0} reviews</Typography>
                  </Box>
                </Grid>
              </Grid>

              <Divider />

              <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
                {/* Styled price pill(s) like design: name on top, price below with green accent */}
                {(() => {
                  // Build a small variants array from available data
                  const variants = [];
                  const name = catalogueDetails?.productname || catalogueDetails?.title || 'Item';
                  const price = catalogueDetails?.price || catalogueDetails?.promotionPrice || 0;
                  // push main variant
                  variants.push({ id: 'main', label: name, price });
                  // if promotion price exists and is different, show as secondary
                  if (catalogueDetails?.promotionPrice && Number(catalogueDetails?.promotionPrice) > 0 && Number(catalogueDetails?.promotionPrice) !== Number(price)) {
                    variants.push({ id: 'promo', label: `${name} (Promo)`, price: catalogueDetails.promotionPrice });
                  }

                  return variants.map((v, idx) => (
                    <Box
                      key={v.id}
                      sx={{
                        border: '2px solid',
                        borderColor: '#2e7d32',
                        borderRadius: '10px',
                        px: 1.5,
                        py: 0.6,
                        minWidth: 110,
                        textAlign: 'center',
                        backgroundColor: idx === 0 ? 'rgba(46,125,50,0.03)' : 'transparent',
                      }}
                    >
                      <Typography variant="caption" sx={{ display: 'block', color: 'text.primary' }}>
                        {v.label}
                      </Typography>
                      <Typography variant="subtitle2" sx={{ color: '#2e7d32', fontWeight: 700 }}>
                        {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(v.price || 0))}
                      </Typography>
                    </Box>
                  ));
                })()}
              </Box>

              <Box sx={{ display: 'flex', gap: 2, mt: 2, justifyContent: 'flex-end', width: '100%' }}>
                <Button variant="contained" color="primary" startIcon={<ShoppingCartIcon />} onClick={handleAddToCart} sx={{ borderRadius: 2, textTransform: 'none' }}>
                  Add to Cart
                </Button>
                {/* <Button variant="outlined" onClick={handleGoToCart} sx={{ borderRadius: 2, textTransform: 'none' }}>
                  Go to cart
                </Button> */}
                <Button
                  variant="text"
                  onClick={async () => {
                    if (!catalogueDetails?.id) return;
                    setReviewsOpen(true);
                    setReviewsLoading(true);
                    try {
                      const res = await getCatalogueReviews(catalogueDetails.id);
                      // backend returns { data: [...] }
                      const payload = res?.data;
                      const data = payload?.data ?? payload?.reviews ?? payload ?? [];
                      setReviews(Array.isArray(data) ? data : []);
                    } catch (err) {
                      setReviews([]);
                    } finally {
                      setReviewsLoading(false);
                    }
                  }}
                  sx={{ textTransform: 'none' }}
                >
                  View reviews
                </Button>
              </Box>

              {/* Review form remains below */}
              <Paper sx={{ p: 2, mt: 2 }} elevation={1}>
                <Typography variant="h6" sx={{ mb: 1 }}>
                  {t('Leave a review')}
                </Typography>
                <Rating
                  name="user-rating"
                  value={userRating}
                  precision={1}
                  onChange={(event, newValue) => setUserRating(newValue || 0)}
                />
                <Divider sx={{ my: 1 }} />
                <input
                  style={{ width: '100%', padding: 8, marginBottom: 8, borderRadius: 4, border: '1px solid #ccc' }}
                  placeholder={t('Title')}
                  value={reviewTitle}
                  onChange={(e) => setReviewTitle(e.target.value)}
                />
                <textarea
                  rows={4}
                  style={{ width: '100%', padding: 8, borderRadius: 4, border: '1px solid #ccc' }}
                  placeholder={t('Write your review')}
                  value={reviewDescription}
                  onChange={(e) => setReviewDescription(e.target.value)}
                />
                <Stack direction="row" spacing={2} justifyContent="flex-end" sx={{ mt: 1 }}>
                  <Button
                    variant="outlined"
                    onClick={() => {
                      setUserRating(0);
                      setReviewTitle('');
                      setReviewDescription('');
                    }}
                  >
                    {t('Cancel')}
                  </Button>
                  <Button
                    variant="contained"
                    disabled={submittingReview}
                    onClick={async () => {
                      if (!catalogueDetails?.id) return;
                      if (!userRating || userRating < 1) {
                        dispatch(
                          setAlert({ show: true, type: ALERT_TYPE.error, message: t('Please provide a rating') })
                        );
                        return;
                      }

                      setSubmittingReview(true);
                      try {
                        const payload = {
                          rating: userRating,
                          title: reviewTitle,
                          description: reviewDescription,
                        };

                        const res = await submitCatalogueRating(catalogueDetails.id, payload);
                        dispatch(
                          setAlert({ show: true, type: ALERT_TYPE.success, message: t('Review submitted successfully') })
                        );

                        setUserRating(0);
                        setReviewTitle('');
                        setReviewDescription('');
                      } catch (err) {
                        dispatch(
                          setAlert({ show: true, type: ALERT_TYPE.error, message: err?.message || t('Failed to submit review') })
                        );
                      } finally {
                        setSubmittingReview(false);
                      }
                    }}
                  >
                    {submittingReview ? t('Submitting...') : t('Submit Review')}
                  </Button>
                </Stack>
              </Paper>
            </Stack>
          </Grid>
        </Grid>
      </Box>

      <Dialog open={reviewsOpen} onClose={() => setReviewsOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Reviews</DialogTitle>
        <DialogContent dividers>
          {reviewsLoading ? (
            <Typography>Loading...</Typography>
          ) : reviews.length === 0 ? (
            <Typography>No reviews found.</Typography>
          ) : (
            reviews.map((r) => (
              <Box key={r.id} sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Typography sx={{ fontWeight: 700 }}>
                    {r.user?.firstName || r.user?.firstName || `User ${r.userId || ''}`}
                  </Typography>
                  <Rating value={Number(r.rating || r.rating || 0)} precision={1} readOnly size="small" />
                </Box>
                <Typography sx={{ fontWeight: 600 }}>{r.title}</Typography>
                <Typography>{r.description}</Typography>
                <Divider sx={{ my: 1 }} />
              </Box>
            ))
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setReviewsOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default SingleCatalogue;
