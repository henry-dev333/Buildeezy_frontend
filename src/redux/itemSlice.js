import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../apis/api";

// ✅ Fetch all catalogue items in the cart
export const fetchCatalogueItems = createAsyncThunk(
  "catalogue/fetchCatalogueItems",
  async (_, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.get("/catalogue/get-items");
      console.log("Fetched Items in Catalogue:", res.data);
      return res.data.data.items; // This is the cart items array
    } catch (err) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

// ✅ Add item to cart
export const addCatalogueItem = createAsyncThunk(
  "catalogue/addCatalogueItem",
  async (item, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.post("/catalogue/add-item", item);
      console.log("Add Item Response:", res.data);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

// ✅ Update item quantity
export const updateCatalogueItem = createAsyncThunk(
  "catalogue/updateCatalogueItem",
  async ({ id, quantity }, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.put(`/catalogue/update-item/${id}`, { quantity });
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

// ✅ Remove item from cart
export const deleteCatalogueItem = createAsyncThunk(
  "catalogue/deleteCatalogueItem",
  async (id, { rejectWithValue }) => {
    try {
      await axiosInstance.delete(`/catalogue/remove-item/${id}`);
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

// ✅ Initial State
const initialState = {
  cartItems: [], // This holds the user's cart items
  loading: false,
  error: null,
};

// ✅ Slice
const catalogueSlice = createSlice({
  name: "catalogue",
  initialState,
  reducers: {
    resetCatalogueState: (state) => {
      state.cartItems = [];
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCatalogueItems.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCatalogueItems.fulfilled, (state, action) => {
        state.loading = false;
        state.cartItems = action.payload; // ✅ FIXED: Use cartItems (not catalogueItems)
      })
      .addCase(fetchCatalogueItems.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    builder
      .addCase(addCatalogueItem.fulfilled, (state, action) => {
        const newItem = action.payload;
        const exists = state.cartItems.find(item => item.id === newItem.id);
        if (exists) {
          // Replace with updated item (immutable)
          state.cartItems = state.cartItems.map(item =>
            item.id === newItem.id ? { ...item, quantity: item.quantity + 1 } : item
          );
        } else {
          state.cartItems.push({ ...newItem, quantity: 1 });
        }
      })

      .addCase(updateCatalogueItem.fulfilled, (state, action) => {
        const updatedItem = action.payload;
        state.cartItems = state.cartItems.map(item =>
          item.id === updatedItem.id ? updatedItem : item
        );
      })

      .addCase(deleteCatalogueItem.fulfilled, (state, action) => {
        const idToRemove = action.payload;
        state.cartItems = state.cartItems.filter(item => item.id !== idToRemove);
      });
  },
});

export const { resetCatalogueState } = catalogueSlice.actions;

export default catalogueSlice.reducer;
