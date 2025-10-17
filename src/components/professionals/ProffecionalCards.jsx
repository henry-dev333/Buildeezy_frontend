import PropTypes from "prop-types";
import { Box, Card, CardContent, styled, Avatar, Chip } from "@mui/material";
import MuiTypography from "../common/MuiTypography";
import { getFirstCharUpperCase } from "../../utils/common";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import BusinessIcon from "@mui/icons-material/Business";
import VerifiedIcon from "@mui/icons-material/Verified";
import { useEffect, useState } from "react";
import { getProfileUrl } from "../../apis/apiEndPoints";
import { useTranslation } from "react-i18next";
import buildeezy from "../../assets/images/buildeezy.png";
import { useSelector } from "react-redux";

const StyledCard = styled(Card)(({ theme }) => ({
  borderRadius: "1rem",
  width: "100%",
  // minWidth: 290,
  // maxWidth: 320,
  minHeight: 320,
  padding: 0,
  transition: "box-shadow 0.2s, border 0.2s, transform 0.2s",
  position: "relative",
  overflow: "visible",
  cursor: "pointer",
  touchAction: "manipulation",
  userSelect: "none",
  WebkitTapHighlightColor: "transparent",
  "&:hover": {
    border: `solid ${theme.palette.primary.main} 1px`,
    boxShadow: theme.shadows[4],
  },
  "&:active": {
    transform: "scale(0.98)",
  },
  pointerEvents: "auto",
}));

function formatCategory(category) {
  if (!category) return "";
  return category
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

const ellipsisStyle = {
  display: "-webkit-box",
  WebkitLineClamp: 2,
  WebkitBoxOrient: "vertical",
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "normal",
  width: "100%",
};

export default function ProffecionalCards({ profile, onClick, showCompletionBadge = false, showVerificationBadge = false }) {

  const { loading } = useSelector((state) => state.config);
  const { t } = useTranslation()

  // Detect if this is an ads profile card or suggested profile
  const isAdsProfile = profile?.adType === 'profile' || profile?.type === 'suggested_profile';
  const isSuggestedProfile = profile?.type === 'suggested_profile';

  console.log('ProffecionalCards received profile:', {
    isAdsProfile,
    isSuggestedProfile,
    keys: Object.keys(profile || {}),
    profile: profile
  });

  let banner;
  if (isAdsProfile && !isSuggestedProfile) {
    banner = profile?.documents?.[0] ||
      profile?.media?.[0] ||
      profile?.image ||
      profile?.banner ||
      "https://images.unsplash.com/photo-1497366754035-f200968a6e72?q=80&w=2069&auto=format&fit=crop";
  } else {
    banner = profile?.profileDesign?.layout?.banner ||
      profile?.banner ||
      profile?.image ||
      profile?.profilePicture ||
      "https://images.unsplash.com/photo-1497366754035-f200968a6e72?q=80&w=2069&auto=format&fit=crop";
  }

  const [imgSrc, setImgSrc] = useState(banner || buildeezy);

  let avatar;
  if (isAdsProfile && !isSuggestedProfile) {
    avatar = profile?.avatar ||
      profile?.logo ||
      profile?.businessLogo ||
      null;
  } else {
    avatar = profile?.avatar || profile?.profilePicture || profile?.image;
  }

  const isDefaultAvatar =
    avatar?.includes("default.png") ||
    avatar?.includes("default.jpg") ||
    avatar?.includes("default_avatar");

  let name;
  if (isAdsProfile && !isSuggestedProfile) {
    name = profile?.businessName ||
      profile?.companyName ||
      profile?.name ||
      profile?.headline ||
      "Business";
  } else {
    name = profile?.name ||
      `${getFirstCharUpperCase(profile?.firstName || '')} ${getFirstCharUpperCase(profile?.lastName || '')}`;
  }

  let slogan;
  if (isAdsProfile && !isSuggestedProfile) {
    slogan = profile?.headline ||
      profile?.title ||
      profile?.adTitle ||
      "";
  } else {
    slogan = profile?.profileDesign?.content?.slogan ||
      profile?.slogan ||
      profile?.tagline ||
      "";
  }

  const description = profile?.description ||
    profile?.summary ||
    profile?.bio ||
    profile?.content ||
    "";

  let profession;
  if (isAdsProfile && !isSuggestedProfile) {
    profession = profile?.adType ||
      profile?.category ||
      profile?.type ||
      "Advertisement";
  } else {
    profession = profile?.category ||
      profile?.userType ||
      profile?.profession ||
      profile?.specialization ||
      "Professional";
  }

  let companyDetails;
  if (isAdsProfile && !isSuggestedProfile) {
    companyDetails = {
      name: "",
      city: profile?.city || profile?.location || ""
    };
  } else {
    companyDetails = profile?.companyDetails ||
      profile?.vendorAdditionalInfo?.companyDetails ||
      profile?.specialistAdditionalInfo?.companyDetails ||
      profile?.contractorAdditionalInfo?.companyDetails ||
      profile?.company ||
      {};
  }

  const isVerified = profile?.isVerified || profile?.verified || false;

  const profileCompletion = profile?.profileCompletionPercentage ||
    profile?.completionPercentage ||
    profile?.completion ||
    0;

  if (loading) {
    return (
      <StyledCard variant="outlined">
        <CardContent
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            minHeight: 200,
          }}
        >
          {t("loading", "Loading...")}
        </CardContent>
      </StyledCard>
    );
  }
  if (!profile) return null

  return (
    <StyledCard
      variant="outlined"
      onClick={onClick}
      sx={{ width: "100%", minWidth: 0 }}
    >
      {/* Banner */}
      <Box
        sx={{
          width: "100%",
          height: 190,
          position: "relative",
          overflow: "visible",
          mb: 0,
          borderTopLeftRadius: "1rem",
          borderTopRightRadius: "1rem",
          borderBottomLeftRadius: "1rem",
          borderBottomRightRadius: "1rem",
          boxSizing: "border-box",
        }}
      >
        <Box
          component="img"
          src={imgSrc}
          onError={() => setImgSrc(buildeezy)}
          alt="banner"
          sx={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: "block",
            borderTopLeftRadius: "1rem",
            borderTopRightRadius: "1rem",
          }}
        />

        <Box sx={{ position: "absolute", top: 8, right: 8, display: "flex", flexDirection: "column", gap: 1 }}>
          {showVerificationBadge && isVerified && (
            <Chip
              icon={<VerifiedIcon />}
              label="Verified"
              color="primary"
              size="small"
              sx={{
                backgroundColor: "rgba(25, 118, 210, 0.9)",
                color: "white",
                fontWeight: "bold",
                '& .MuiChip-icon': {
                  color: "white"
                }
              }}
            />
          )}

          {showCompletionBadge && profileCompletion === 100 && (
            <Chip
              icon={<VerifiedIcon />}
              label="Complete"
              color="success"
              size="small"
              sx={{
                backgroundColor: "rgba(46, 125, 50, 0.9)",
                color: "white",
                fontWeight: "bold",
                '& .MuiChip-icon': {
                  color: "white"
                }
              }}
            />
          )}
        </Box>
      </Box>
      <CardContent
        sx={{
          pt: 2,
          pb: 2,
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-start",
          // height: "100%",
        }}
      >
        <Box
          sx={{
            width: "100%",
            borderBottomLeftRadius: "1rem",
            borderBottomRightRadius: "1rem",
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            minHeight: 90,
            justifyContent: "flex-start",
            mb: 2,
          }}
        >
          {slogan && (
            <MuiTypography
              variant="h6"
              sx={{
                fontWeight: 500,
                fontSize: "0.95rem",
                color: "primary.main",
                mb: 0.5,
                lineHeight: 1.2,
                ...ellipsisStyle,
              }}
            >
              {slogan}
            </MuiTypography>
          )}
          {description && (
            <MuiTypography
              variant="subtitle2"
              sx={{
                minHeight: "35px",
                fontSize: "0.85rem",
                fontWeight: 400,
                color: "text.secondary",
                mb: 0.5,
                ...ellipsisStyle,
              }}
            >
              {description}
            </MuiTypography>
          )}
        </Box>
        <Box
          sx={{ display: "flex", alignItems: "center", width: "100%", mb: 1 }}
        >
          {/* {avatar && !isDefaultAvatar ? (
            <Avatar
              src={avatar}
              alt={name}
              sx={{
                width: 56,
                height: 56,
                mr: 2,
                bgcolor: "white",
                color: "white",
                border: "2px solid #eee",
                fontWeight: 700,
                fontSize: 28,
                boxShadow: "none",
              }}
            >
              {profile.firstName?.[0]}
            </Avatar>
          ) : (
            <Box
              sx={{
                width: 56,
                height: 56,
                mr: 2,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                bgcolor: "transparent",
              }}
            >
              <AccountCircleIcon
                sx={{ fontSize: 40, color: "text.secondary" }}
              />
            </Box>
          )} */}

          {avatar ? (
            <Avatar
              src={avatar}
              alt={name}
              sx={{
                width: 56,
                height: 56,
                mr: 2,
                bgcolor: "white",
                color: "text.secondary",
                border: "2px solid #eee",
                fontWeight: 700,
                fontSize: 28,
                boxShadow: "none",
              }}
            >
              {isAdsProfile && !isSuggestedProfile
                ? name?.[0]?.toUpperCase()
                : profile.firstName?.[0]?.toUpperCase()
              }
            </Avatar>
          ) : (
            <Box
              sx={{
                width: 56,
                height: 56,
                mr: 2,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                bgcolor: "transparent",
              }}
            >
              {isAdsProfile && !isSuggestedProfile ? (
                <BusinessIcon
                  sx={{ fontSize: 32, color: "text.secondary" }}
                />
              ) : (
                <AccountCircleIcon
                  sx={{ fontSize: 32, color: "text.secondary" }}
                />
              )}
            </Box>
          )}
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-start",
              minWidth: 0,
            }}
          >
            <MuiTypography
              variant="h5"
              sx={{
                fontWeight: 600,
                fontSize: "0.85rem",
                color: "text.primary",
                lineHeight: 1,
              }}
            >
              {name}
            </MuiTypography>
            <MuiTypography
              variant="subtitle2"
              sx={{
                color: "primary.main",
                fontWeight: 500,
                minHeight: 0,
              }}
            >
              {t(`categories.${profession}`, formatCategory(profession))}
            </MuiTypography>
          </Box>
        </Box>
        {(companyDetails.name || companyDetails.city) && (
          <Box sx={{ display: "flex", alignItems: "center", width: "100%", mt: 0.5 }}>
            <BusinessIcon
              sx={{
                fontSize: 20,
                color: "text.secondary",
                ml: 1,
                mr: 2,
                bgcolor: "transparent",
              }}
            />
            <Box>
              {companyDetails.name && (
                <MuiTypography
                  variant="body2"
                  sx={{
                    fontWeight: 500,
                    fontSize: "0.75rem",
                    color: "text.primary",
                    lineHeight: 1.2,
                  }}
                >
                  {companyDetails.name}
                </MuiTypography>
              )}
              {companyDetails.city && (
                <MuiTypography
                  variant="caption"
                  sx={{
                    color: "text.secondary",
                    fontSize: "0.7rem"
                  }}
                >
                  {companyDetails.city}
                </MuiTypography>
              )}
            </Box>
          </Box>
        )}
      </CardContent>
    </StyledCard>
  );
}

ProffecionalCards.propTypes = {
  profile: PropTypes.object.isRequired,
  onClick: PropTypes.func,
  cardWidth: PropTypes.oneOfType([
    PropTypes.number,
    PropTypes.string,
    PropTypes.object,
  ]),
};
