import { useState } from "react";
import { Box, Typography, Button, Divider, TextField } from "@mui/material";

export default function OrderSummary({ subtotal, shipping = 0, total, onCheckout }) {
  const [coupon, setCoupon] = useState("");
  const [discount, setDiscount] = useState(0);

  // ✅ Apply Coupon Logic
  const handleApplyCoupon = () => {
    if (coupon.toLowerCase() === "save10") {
      setDiscount(subtotal * 0.1); // 10% off
    } else {
      setDiscount(0);
      alert("Invalid Coupon Code");
    }
  };

  const finalTotal = subtotal - discount + shipping;

  return (
    <Box
      sx={{
        p: 3,
        border: "1px solid",
        borderColor: "divider",
        borderRadius: 2,
        boxShadow: 2,
        bgcolor: "background.paper",
        mt: 2,
        display: "flex", // ✅ side-by-side
        flexDirection: { xs: "column", md: "row" },
        gap: 3,
      }}
    >
      {/* Coupon Section */}
      <Box sx={{ flex: 1 }}>
        <Typography variant="h6" fontWeight="bold" sx={{ mb: 2 }}>
          Have a Coupon?
        </Typography>
        <Box sx={{ display: "flex", gap: 1 }}>
          <TextField
            size="small"
            fullWidth
            placeholder="Enter coupon code"
            value={coupon}
            onChange={(e) => setCoupon(e.target.value)}
          />
          <Button variant="contained" color="primary" onClick={handleApplyCoupon}>
            Apply
          </Button>
        </Box>
      </Box>

      {/* Cart Summary Section */}
      <Box sx={{ flex: 1 }}>
        <Typography variant="h6" fontWeight="bold" sx={{ mb: 2 }}>
          Order Summary
        </Typography>

        <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
          <Typography variant="body2">Subtotal</Typography>
          <Typography variant="body2" fontWeight="600">${subtotal}</Typography>
        </Box>

        <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
          <Typography variant="body2">Shipping</Typography>
          <Typography variant="body2" fontWeight="600">
            {shipping === 0 ? "Free" : `$${shipping}`}
          </Typography>
        </Box>

        {discount > 0 && (
          <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1, color: "green" }}>
            <Typography variant="body2">Discount</Typography>
            <Typography variant="body2" fontWeight="600">- ${discount.toFixed(2)}</Typography>
          </Box>
        )}

        <Divider sx={{ my: 2 }} />

        <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2 }}>
          <Typography variant="subtitle1" fontWeight="bold">Grand Total</Typography>
          <Typography variant="subtitle1" fontWeight="bold" color="primary">
            ${finalTotal.toFixed(2)}
          </Typography>
        </Box>

        <Button
          fullWidth
          sx={{
            mt: 1,
            py: 1.5,
            borderRadius: 2,
            backgroundColor: '#719C40',
            color: '#fff',
            '&:hover': {
              backgroundColor: '#5f8133',
            },
          }}
          variant="contained"
          onClick={onCheckout}
        >
          Proceed To Checkout
        </Button>
      </Box>
    </Box>
  );
}
