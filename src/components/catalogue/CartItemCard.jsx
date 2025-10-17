import { Box, Typography, IconButton } from "@mui/material";
import { Add, Remove, Close } from "@mui/icons-material";

export default function CartItemCard({ item, onIncrease, onDecrease, onRemove }) {
  const { catalogue, quantity } = item;
console.log("catalogue item in cart:", catalogue);
  // Early return if catalogue data is missing
  if (!catalogue) {
    return (
      <Box sx={{ border: '1px solid red', borderRadius: 2, p: 2, mb: 2 }}>
        <Typography color="error">❌ Catalogue data is missing for this cart item.</Typography>
      </Box>
    );
  }

  // catalogue.image might be a string URL or an object with a url property.
  // Normalize to a string URL and ensure it's absolute or relative as needed.
  let imageUrl = catalogue.catalogueImages?.[0]?.imageUrl || "/default-image.jpg"; // Fallback to default image
  if (catalogue.image) {
    if (typeof catalogue.image === "string") {
      imageUrl = catalogue.image;
    } else if (typeof catalogue.image === "object" && catalogue.image.url) {
      imageUrl = catalogue.image.url;
    }
  }
  const title = catalogue.title || "Untitled Item";
  const description = catalogue.description || "No description available";
  const price = Number(catalogue.price ?? 0);
  const total = price * quantity;

  console.log("imageUr1l:", catalogue.catalogueImages?.[0]?.imageUrl);
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: { xs: "column", sm: "row" },
        alignItems: "center",
        border: "1px solid",
        borderColor: "divider",
        borderRadius: 2,
        width: "100%",
        position: "relative",
        p: { xs: 1, sm: 2 },
        mb: 2,
        gap: 2,
      }}
    >
      {/* Image and Text Info */}
      <Box sx={{ display: "flex", alignItems: "center", flex: 2, width: "100%" }}>
        <img
          src={imageUrl}
          alt={title}
          height={80}
          width={80}
          style={{ borderRadius: 8, objectFit: "cover", minWidth: 80 }}
          onError={(e) => {
            // Fallback to a local default image so the UI doesn't show a broken image.
            // Use dataset to avoid infinite loop if default also fails.
            if (e.target.dataset.fallback !== "true") {
              e.target.dataset.fallback = "true";
              e.target.src = "/default-image.jpg";
            }
          }}
        />
        <Box sx={{ ml: 2, flex: 1, position: "relative" }}>
          {/* Remove button on small screens */}
          <Box
            sx={{
              width: 40,
              textAlign: "center",
              position: "absolute",
              top: -40,
              right: -10,
              display: { xs: "flex", sm: "none" },
            }}
          >
            <IconButton color="error" onClick={onRemove}>
              <Close />
            </IconButton>
          </Box>
          <Typography variant="subtitle1" fontWeight="bold" noWrap>
            {title}
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{
              display: { xs: "none", sm: "block" },
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              maxWidth: "100%",
            }}
          >
            {description}
          </Typography>
        </Box>
      </Box>

      {/* Quantity Controls */}
      <Box
        sx={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <IconButton onClick={onDecrease}>
          <Remove />
        </IconButton>
        <Typography sx={{ mx: 1 }}>{quantity}</Typography>
        <IconButton onClick={onIncrease}>
          <Add />
        </IconButton>
      </Box>

      {/* Total Price */}
      <Typography sx={{ flex: 1, textAlign: "center", fontWeight: 600 }}>
        ${total.toFixed(2)}
      </Typography>

      {/* Remove button on desktop */}
      <Box sx={{ width: 40, textAlign: "center", display: { xs: "none", sm: "flex" } }}>
        <IconButton color="error" onClick={onRemove}>
          <Close />
        </IconButton>
      </Box>
    </Box>
  );
}
