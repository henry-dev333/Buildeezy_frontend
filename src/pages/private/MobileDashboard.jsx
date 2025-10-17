import { Box, Divider } from "@mui/material";
import MuiTypography from "../../components/common/MuiTypography";
import DashboardCard from "../../components/dashboard/DashboardCard";
import SearchBox from "../../components/appBar/SearchBox";
import { useEffect, useState, useRef } from "react";
import ProffecionalCards from "../../components/professionals/ProffecionalCards";
import ProfessionalProfilePopup from "../../components/professionals/ProfessionalProfilePopup";
import { getUsers, searchTalents } from "../../apis/apiEndPoints";
import { USER_TYPES } from "../../utils/constants/login";
import Overview from "./Overview";
import { useTranslation } from "react-i18next";

export default function MobileDashboard({
  profileData,
  searchQuery,
  setSearchQuery,
  cards,
  greeting,
  allowedUserTypes,
  user,
}) {
  const { t } = useTranslation();
  const [professionals, setProfessionals] = useState([]);
  const [loading, setLoading] = useState(false);
  const [init, setInit] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [loadingSearch, setLoadingSearch] = useState(false);
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState("");
  const searchTimeoutRef = useRef(null);




  // Debounce search query
  useEffect(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    searchTimeoutRef.current = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 300);

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [searchQuery]);

  useEffect(() => {
    async function performSearch() {
      if (!debouncedSearchQuery.trim()) {
        setSearchResults([]);
        setLoadingSearch(false);
        return;
      }

      setLoadingSearch(true);
      try {
        const response = await searchTalents({
          search: debouncedSearchQuery,
          userType: ['contractor', 'specialist'],
          page: 1,
          pageSize: 50,
        });

        setSearchResults(response.data.data || []);
        console.log('Mobile search results:', response.data.data?.length || 0);
      } catch (error) {
        console.error('Mobile search error:', error);
        setSearchResults([]);
      } finally {
        setLoadingSearch(false);
      }
    }

    performSearch();
  }, [debouncedSearchQuery]);

  useEffect(() => {
    async function fetchProfessionals() {
      setLoading(true);
      try {
        const res = await getUsers();
        setProfessionals(
          res.data.data.filter(
            (u) =>
              u.userType === USER_TYPES.specialist ||
              u.userType === USER_TYPES.contractor
          )
        );
      } catch {
        setProfessionals([]);
      } finally {
        setLoading(false);
        setInit(true);
      }
    }
    fetchProfessionals();
  }, []);


  const displayedProfessionals = searchQuery ? searchResults : [];

  return (
    <Box sx={{ mb: 2 }}>
      <MuiTypography variant="h1" sx={{ fontWeight: 500, lineHeight: 1.6 }}>
        {`${greeting}, ${profileData?.firstName || "User"}!`}
      </MuiTypography>

      <Divider sx={{ mt: 2 }} />
      <Box sx={{ width: "100%", mt: 2, mb: 2 }}>
        <SearchBox
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder={t("milestone.search_talent")}
        />
      </Box>
      {searchQuery && (
        <Box sx={{ mt: 2 }}>
          <MuiTypography variant="h3" sx={{ mb: 2 }}>
            {t("dashboard.search_results", "Search Results")}
            {!loadingSearch && displayedProfessionals.length > 0 && ` (${displayedProfessionals.length})`}
          </MuiTypography>

          {loadingSearch && <MuiTypography>Searching...</MuiTypography>}
          {!loadingSearch && displayedProfessionals.length === 0 && debouncedSearchQuery && (
            <MuiTypography sx={{ color: "text.secondary", fontStyle: "italic" }}>
              No professionals found for "{debouncedSearchQuery}"
            </MuiTypography>
          )}
          {!loadingSearch && displayedProfessionals.length > 0 && (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              {displayedProfessionals.map((user) => (
                <ProffecionalCards
                  key={user.id}
                  profile={user}
                  onClick={() => {
                    setSelectedUser(user);
                    setDialogOpen(true);
                  }}
                  showCompletionBadge={false}
                  showVerificationBadge={true}
                />
              ))}
            </Box>
          )}
        </Box>
      )}


      <Box sx={{ mt: 3, display: "flex", flexWrap: "wrap", gap: 2 }}>
        {(Array.isArray(cards) ? cards : []).map(({ id, isDisabled, onClick, title, ...rest }) => (
          <DashboardCard
            key={id}
            title={title}
            disabled={isDisabled}
            onClick={onClick}
            {...rest}
          />
        ))}
      </Box>

      {/* Professional Profile Popup */}
      <ProfessionalProfilePopup
        open={dialogOpen}
        user={selectedUser}
        onClose={() => setDialogOpen(false)}
      />

      {allowedUserTypes?.includes(user?.userType) && (
        <Box sx={{ height: "100%", my: 2.5 }}>
          <MuiTypography variant="h2" sx={{ mb: 0 }}>
            {t("overview.overview")}
          </MuiTypography>
          <Divider sx={{ my: 2.5 }} />
          <Overview />
        </Box>
      )}
    </Box>
  );
}
