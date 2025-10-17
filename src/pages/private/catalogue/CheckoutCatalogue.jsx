import { useEffect, useState } from "react";
import {
  Box,
  Divider,
  Grid,
  Dialog,
  DialogContent,
  CircularProgress,
  Button,
} from "@mui/material";
import { useNavigate } from "react-router-dom";

import CartItemCard from "../../../components/catalogue/CartItemCard";
import OrderSummary from "../../../components/catalogue/OrderSummay";
import CartHeader from "../../../components/catalogue/Cardheader";
import PaymentMethodSelector from "../../../components/common/PaymentMethodSelector";
import axiosInstance from "../../../apis/api";

export default function CheckoutCatalogue() {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState(null);

  // ✅ Fetch cart items on mount
  useEffect(() => {
    const fetchCartItems = async () => {
      try {
        setLoading(true);
        const res = await axiosInstance.get("/catalogue/get-items");
        setCartItems(res.data.data.items || []);
      } catch (err) {
        console.error("❌ Error fetching catalogue:", err);
        setError("Failed to load cart items.");
      } finally {
        setLoading(false);
      }
    };

    fetchCartItems();
  }, []);

  // ✅ Update item in local state
  const updateItemInState = (updatedItem) => {
    setCartItems((prevItems) =>
      prevItems.map((item) =>
        item.id === updatedItem.id ? updatedItem : item
      )
    );
  };

  // ✅ Handle quantity increase
  const handleIncrease = async (id, currentQty) => {
    try {
      const res = await axiosInstance.put(`/catalogue-cart`, {
        catalogueId: id,
        quantity: currentQty + 1,
      });
      updateItemInState(res.data.data); // assuming backend sends { data: updatedCartItem }
    } catch (err) {
      console.error("❌ Failed to increase quantity", err);
    }
  };

  // ✅ Handle quantity decrease
  const handleDecrease = async (id, currentQty) => {
    if (currentQty > 1) {
      try {
        const res = await axiosInstance.put(`/catalogue-cart`, {
          catalogueId: id,
          quantity: currentQty - 1,
        });
        updateItemInState(res.data.data);
      } catch (err) {
        console.error("❌ Failed to decrease quantity", err);
      }
    }
  };

  // ✅ Handle item removal
  const handleRemove = async (id) => {
    try {
      await axiosInstance.delete(`/catalogue-cart`, {
        data: { catalogueId: id },
      });
      setCartItems(prev => prev.filter(item => item.id !== id));
    } catch (err) {
      console.error("❌ Failed to remove item", err);
    }
  };

  // ✅ Compute total
  const cartTotal = cartItems.length
    ? cartItems.reduce((sum, item) => sum + item.catalogue.price * item.quantity, 0)
    : 0;

  const catalogueDetails = {
    items: cartItems.map(({ id, quantity, catalogue }) => ({
      id,
      quantity,
      price: catalogue.price,
    })),
    total: cartTotal,
    fee: 0,
    coupon: null,
  };

  // ✅ UI states
  if (loading) {
    return (
      <Box sx={{ textAlign: "center", mt: 4 }}>
        <CircularProgress />
        <div>Loading catalogue...</div>
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ textAlign: "center", mt: 4, color: "red" }}>
        {error}
      </Box>
    );
  }

  if (!cartItems.length) {
    return (
      <Box sx={{ textAlign: "center", mt: 4 }}>
        <Box sx={{ mb: 2 }}>No items in your cart.</Box>
        <Button variant="contained" onClick={() => navigate('/catalogue')}>Back to catalogue</Button>
      </Box>
    );
  }

  // ✅ Render main content
  return (
    <Box sx={{ p: { xs: 0, md: 2 } }}>
      <Grid spacing={3} sx={{ alignItems: "flex-start", flexDirection: "column" }}>
        <Grid xs={12} md={8} sx={{ width: "100%" }}>
          <Box sx={{ display: "flex",marginBottom:"5px", alignItems: "center", justifyContent: "space-between" }}>
            <CartHeader />
            <Button variant="outlined" onClick={() => navigate('/catalogue')}>Back to catalogue</Button>
          </Box>
          
          <Divider />
          <Box sx={{ mt: 2 }}>
            {cartItems.map((item) => (
              <CartItemCard
                key={item.id}
                item={item}
                onIncrease={() => handleIncrease(item.id, item.quantity)}
                onDecrease={() => handleDecrease(item.id, item.quantity)}
                onRemove={() => handleRemove(item.id)}
              />
            ))}
          </Box>
        </Grid>

        <Divider sx={{ fontSize: "2rem" }} />

        <Grid item xs={12} md={4}>
          <OrderSummary
            subtotal={cartTotal}
            shipping={0}
            total={cartTotal}
            onCheckout={() => setOpen(true)}
          />
        </Grid>
      </Grid>

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="md">
        <DialogContent>
          <PaymentMethodSelector
            page="catalogue"
            currency="USD"
            description={`Payment for catalogue items worth $${cartTotal}`}
            catalogueDetails={catalogueDetails}
            onPaymentSuccess={() => {
              alert("✅ Payment Successful!");
              setOpen(false);
            }}
            onPaymentFailure={() => alert("❌ Payment Failed. Please try again.") }
          />
        </DialogContent>
      </Dialog>
    </Box>
  );
}
