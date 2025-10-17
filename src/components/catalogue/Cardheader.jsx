    import { Box, Typography } from "@mui/material";

    export default function CartHeader() {
    return (
        <Box
        sx={{
            display: { xs: "none", sm: "flex" }, // Hide on mobile, show on tablet+
            alignItems: "center",
            px: 2,
            py: 1,
            fontWeight: "bold",
         
        }}
        >
        {/* Same flex ratios as CartItemCard */}
        <Typography sx={{ flex: 2, textAlign : "left", fontSize: 15 }}>Item</Typography>
        <Typography sx={{ flex: 1, textAlign: "center", ml : 2  , fontSize: 15 }}>Type</Typography>
        <Typography sx={{ flex: 1, textAlign: "center", fontSize: 15 }}>
            Quantity
        </Typography>
        <Typography sx={{ flex: 1, textAlign: "center" , mr : 4 ,fontSize: 15 }}>
            Total
        </Typography>
        </Box>
    );
    }
