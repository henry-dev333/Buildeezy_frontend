import { Box, Typography, Button, Container } from "@mui/material";
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import HourglassEmptyIcon from "@mui/icons-material/HourglassEmpty";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import CelebrationIcon from "@mui/icons-material/Celebration";
import { postCatalogueConfirmPayment } from "../../../apis/apiEndPoints"; // Make sure to import the correct API function

const PaymentStatusHandler = () => {
  const { type, id } = useParams(); // Get the type and ID (order ID or other relevant ID)
  console.log("PaymentStatusHandler params:", { type, id });
  const navigate = useNavigate();
  const [paymentStatus, setPaymentStatus] = useState("processing"); // Initial state: processing
  const [paymentMessage, setPaymentMessage] = useState("Processing your payment...");
  const [isPolling, setIsPolling] = useState(true);

  // Function to check the payment status
  const confirmPayment = async () => {
    try {
      let response;

      // Assuming type is catalogue, add other types as necessary
      if (type === "catalogue") {
        console.log("Calling postCatalogueConfirmPayment", { orderId: id });
        response = await postCatalogueConfirmPayment({ orderId: id });
        console.log("postCatalogueConfirmPayment response:", response);
      } else {
        // Handle other payment types
      }

      if (response?.data?.paymentStatus === "paid" || response?.data?.status === "completed") {
        setPaymentStatus("success");
        setPaymentMessage("Your payment has been successfully processed. 🎉");
        setIsPolling(false); // Stop polling after success
      } else if (response?.data?.paymentStatus === "pending") {
        setPaymentStatus("pending");
        setPaymentMessage("Your payment is pending. Please wait for confirmation.");
      } else {
        setPaymentStatus("failed");
        setPaymentMessage("Payment failed. Please try again.");
        setIsPolling(false); // Stop polling after failure
      }
    } catch (error) {
      console.error("Error confirming payment:", error);
      // If axios error, try to extract response data
      if (error?.response) {
        console.error("confirm payment server response:", error.response.data);
      }
      setPaymentStatus("failed");
      setPaymentMessage("Payment failed. Please try again.");
      setIsPolling(false); // Stop polling after failure
    }
  };

  // Polling the payment status every 5 seconds until success or failure
  useEffect(() => {
    const pollingInterval = setInterval(() => {
      if (isPolling) {
        confirmPayment();
      }
    }, 5000); // Poll every 5 seconds

    // Clear the interval if the status changes to success or failed
    if (!isPolling) {
      clearInterval(pollingInterval);
    }

    // Cleanup on component unmount
    return () => clearInterval(pollingInterval);
  }, [isPolling, id, type]);

  // Handle navigation based on payment status
  const handleNavigation = () => {
    if (paymentStatus === "success") {
      navigate(`/catalogue`); // Go to catalogue or your desired page
    } else if (paymentStatus === "failed") {
      navigate(`/catalogue/checkout`); // Navigate to failed page or try again page
    } else {
      navigate(`/catalogue/checkout/${id}`); // Redirect to checkout page or stay on payment processing
    }
  };

  // Determine which icon and button label to show based on the payment status
  const getIconAndButtonLabel = () => {
    switch (paymentStatus) {
      case "processing":
        return {
          icon: <HourglassEmptyIcon sx={{ fontSize: 80, color: "#ff9800" }} />,
          buttonLabel: "Retry Payment",
        };
      case "pending":
        return {
          icon: <HourglassEmptyIcon sx={{ fontSize: 80, color: "#ff9800" }} />,
          buttonLabel: "Wait for Confirmation",
        };
      case "success":
        return {
          icon: <CheckCircleOutlineIcon sx={{ fontSize: 80, color: "#4caf50" }} />,
          buttonLabel: "Go to Catalogue",
        };
      case "failed":
        return {
          icon: <ErrorOutlineIcon sx={{ fontSize: 80, color: "#f44336" }} />,
          buttonLabel: "Try Again",
        };
      default:
        return {};
    }
  };

  const { icon, buttonLabel } = getIconAndButtonLabel();

  return (
    <Container maxWidth="sm">
      <Box
        sx={{
          mt: 10,
          p: 5,
          boxShadow: 6,
          borderRadius: 3,
          backgroundColor: "#ffffff",
          textAlign: "center",
        }}
      >
        {icon}
        <Typography variant="h4" fontWeight="bold" mt={2} gutterBottom>
          {paymentStatus === "success" ? "Payment Successful! 🎉" : paymentStatus === "failed" ? "Payment Failed" : "Processing Payment..."}
        </Typography>
        <Typography variant="body1" color="text.secondary" mb={3}>
          {paymentMessage}
        </Typography>
        {paymentStatus !== "pending" && (
          <Button
            onClick={handleNavigation}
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
            {buttonLabel}
          </Button>
        )}
      </Box>
    </Container>
  );
};

export default PaymentStatusHandler;
