import { useParams, useNavigate } from "react-router-dom";
import { Box, Typography, Button, Container, Stack } from "@mui/material";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import CelebrationIcon from "@mui/icons-material/Celebration";
import HourglassEmptyIcon from "@mui/icons-material/HourglassEmpty";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import {
  postAdsConfirmPayment,
  postMilestoneConfirmPayment,
  postWebinarconfirmPayment,
  postCatalogueConfirmPayment,
} from "../../../apis/apiEndPoints";
import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { setAlert } from "../../../redux/configSlice";
import { ALERT_TYPE } from "../../../utils/constants/config";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";

const PaymentSuccessPage = () => {
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const jobId = searchParams.get("jobId");
  const [paymentResponse, setPaymentResponse] = useState(null);
  const [paymentStatus, setPaymentStatus] = useState("loading");

  const { type, id } = useParams();
  const navigate = useNavigate();

  const paymentLabels = {
    webinar: t("payment.webinar"),
    ads: t("payment.ads"),
    milestone: t("payment.milestone"),
    catalogue: t("payment.catalogue"),
  };

  const labelMap = {
    webinar: "Post Webinar",
    ads: "Go to Ads",
    milestone: "Go to Milestone",
    catalogue: "Go to Catalogue",
  };

  const label = labelMap[type] || "Go Back";

  const getStatusContent = () => {
    switch (paymentStatus) {
      case "loading":
        return {
          icon: <HourglassEmptyIcon sx={{ fontSize: 80, color: "#ff9800" }} />,
          title: t("payment.processing"),
          message: t("payment.processingMessage") || "Processing your payment...",
          showButton: false,
        };
      case "pending":
        return {
          icon: <HourglassEmptyIcon sx={{ fontSize: 80, color: "#ff9800" }} />,
          title: t("payment.pending"),
          message:
            t("payment.pendingMessage") ||
            "Payment is being processed. You will be notified once it's completed.",
          showButton: false,
        };
      case "success":
        return {
          icon: <CheckCircleOutlineIcon sx={{ fontSize: 80, color: "#4caf50" }} />,
          title: t("payment.success") || "Payment Success",
          message: paymentLabels[type] || "",
          showButton: true,
          showCelebration: true,
        };
      case "failed":
      default:
        return {
          icon: <ErrorOutlineIcon sx={{ fontSize: 80, color: "#f44336" }} />,
          title: t("payment.failed") || "Payment Failed",
          message:
            t("payment.failedMessage") ||
            "There was an issue processing your payment. Please try again.",
          showButton: false,
        };
    }
  };

  const statusContent = getStatusContent();

  const handleClick = () => {
    switch (type) {
      case "webinar":
        navigate(`/add-webinar?id=${id}`, {
          state: {
            webinarId: paymentResponse?.data?.webinar?.id,
            activeTab: 1,
            fromPayment: true,
          },
        });
        break;
      case "ads":
        navigate(`/my-ads/view/${id}`);
        break;
      case "milestone":
        navigate(`/my-contracts/view/${jobId}`);
        break;
      case "catalogue":
        // Navigate to catalogue checkout success page
        navigate(`/catalogue/checkout-success/${type}/${id}`);
        break;
      default:
        navigate("/dashboard");
        break;
    }
  };


  useEffect(() => {
    if (!id || !type) return;

    const confirmPayment = async () => {
      try {
        let response;

        // Check if payment is for catalogue
        if (type === "webinar") {
          response = await postWebinarconfirmPayment({ webinarId: id });
        } else if (type === "ads") {
          response = await postAdsConfirmPayment({ adId: id });
        } else if (type === "milestone") {
          response = await postMilestoneConfirmPayment(id);
        } else if (type === "catalogue") {
          response = await postCatalogueConfirmPayment({ orderId: id });
        }

        setPaymentResponse(response);

        const respData = response?.data || {};
        const responsePaymentStatus =
          respData.data?.paymentStatus ||
          respData.paymentStatus ||
          respData.status ||
          respData.data?.status ||
          "success";

        const transactionStatus = respData.data?.transaction?.status;
        const narration = respData.data?.transaction?.narration;
        const paymentSuccess = respData.success;

        let finalPaymentStatus;

        if (
          responsePaymentStatus === "paid" ||
          responsePaymentStatus === "completed" ||
          responsePaymentStatus === "success" ||
          transactionStatus === "verified" ||
          narration === "Approved" ||
          (paymentSuccess === true && transactionStatus === "verified")
        ) {
          finalPaymentStatus = "success";
        } else if (
          responsePaymentStatus === "pending" ||
          responsePaymentStatus === "pending_payment" ||
          transactionStatus === "pending" ||
          narration === "Pending"
        ) {
          finalPaymentStatus = "pending";
        } else if (
          responsePaymentStatus === "failed" ||
          transactionStatus === "failed" ||
          narration === "Failed" ||
          paymentSuccess === false
        ) {
          finalPaymentStatus = "failed";
        } else {
          finalPaymentStatus = "success";
        }

        setPaymentStatus(finalPaymentStatus);

        if (finalPaymentStatus === "pending") {
          dispatch(
            setAlert({
              show: true,
              type: ALERT_TYPE.warning,
              message:
                respData.data?.message ||
                respData.message ||
                t("payment.pendingAlert") ||
                "Payment is being processed. Please wait for confirmation.",
            })
          );
        } else if (finalPaymentStatus === "success") {
          dispatch(
            setAlert({
              show: true,
              type: ALERT_TYPE.success,
              message:
                respData.data?.message ||
                respData.message ||
                t("payment.successAlert") ||
                "Payment completed successfully!",
            })
          );
        } else {
          dispatch(
            setAlert({
              show: true,
              type: ALERT_TYPE.error,
              message:
                respData.data?.message ||
                respData.message ||
                t("payment.failedAlert") ||
                "Payment processing failed. Please try again.",
            })
          );
        }
      } catch (error) {
        setPaymentStatus("failed");
        dispatch(
          setAlert({
            show: true,
            type: ALERT_TYPE.error,
            message: error?.message || t("payment.failedAlert") || "Payment failed",
          })
        );
      }
    };

    confirmPayment();
  }, [id, type, dispatch, t]);

  return (
    <Container maxWidth="sm">
      <Box
        sx={(theme) => ({
          mt: 10,
          p: 5,
          boxShadow: 6,
          borderRadius: 3,
          backgroundColor:
            theme.palette.mode === "dark" ? theme.palette.grey[800] : "#ffffff",
          textAlign: "center",
        })}
      >
        {statusContent.icon}
        <Box display="flex" alignItems="center" justifyContent="center" mt={4} mb={2}>
          <Typography variant="h1" fontWeight="bold" gutterBottom>
            {statusContent.title}
          </Typography>
          {statusContent.showCelebration && (
            <CelebrationIcon
              sx={{
                color: "#ff9800",
                fontSize: 30,
                ml: 2,
                mb: 2,
              }}
            />
          )}
        </Box>
        <Typography variant="body1" color="text.secondary" mb={3}>
          {statusContent.message}
        </Typography>
        {statusContent.showButton && (
          <Button
            onClick={handleClick}
            variant="contained"
            sx={{
              backgroundColor: "#779F26",
              color: "#ffffff",
              px: 4,
              py: 1.5,
              fontWeight: "bold",
              borderRadius: "8px",
              "&:hover": {
                backgroundColor: "#678c20",
              },
            }}
          >
            {label}
          </Button>
        )}
      </Box>
    </Container>
  );
};

export default PaymentSuccessPage;
