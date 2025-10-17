// import { Box, Stack, Divider, Avatar } from "@mui/material";
// import MuiTypography from "../common/MuiTypography";
// import { useTranslation } from "react-i18next";
// import { useNavigate } from "react-router-dom";

// // Utility to format category string
// function formatCategory(category) {
//   if (!category) return "";
//   return category
//     .split("_")
//     .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
//     .join(" ");
// }

// function GeneralInformation({ jobDetails, allUsers = [] }) {
//   const { t } = useTranslation();
//   const navigate = useNavigate();

//   return (
//     <Box sx={{ mt: 4, mb: 2 }}>
//       <MuiTypography variant="h3" sx={{ fontWeight: 600, mb: 1.5 }}>
//         {t("milestone.general_information")}
//       </MuiTypography>
//       <Divider sx={{ mb: 2 }} />
//       <Stack spacing={3}>
//         {/* Client section */}
//         <MuiTypography variant="h3" sx={{ mb: 1.5 }}>
//           {t("milestone.client")}
//         </MuiTypography>
//         <Stack direction="row" alignItems="center" spacing={1}>
//           <Avatar
//             src={
//               jobDetails?.author?.avatar
//                 ? jobDetails.author.avatar.startsWith("http")
//                   ? jobDetails.author.avatar
//                   : `https://useruploads-development.buildeezy.com/${jobDetails.author.avatar}`
//                 : ""
//             }
//             alt="profile"
//             sx={{ width: 48, height: 48, cursor: "pointer" }}
//             onClick={() => {
//               if (jobDetails?.author?.id) {
//                 navigate(`/dashboard/view/${jobDetails.author.id}/profile`);
//               }
//             }}
//           />
//           <Box>
//             <MuiTypography
//               variant="h6"
//               className="text-ellipsis"
//               sx={{
//                 maxWidth: { xs: 276, sm: 400 },
//                 fontWeight: 500,
//                 whiteSpace: "nowrap",
//                 fontSize: "0.8rem",
//               }}
//             >
//               {jobDetails?.author?.firstName} {jobDetails?.author?.lastName}
//             </MuiTypography>
//             {/* Show client category if available */}
//             {(() => {
//               const user = allUsers.find(
//                 (u) => String(u.id) === String(jobDetails?.author?.id)
//               );
//               const category = user?.category || jobDetails?.author?.category;
//               return category ? (
//                 <MuiTypography
//                   variant="subtitle2"
//                   className="text-ellipsis"
//                   sx={{ maxWidth: { xs: 276, sm: 400 }, fontSize: "0.75rem" }}
//                 >
//                   {formatCategory(category)}
//                 </MuiTypography>
//               ) : null;
//             })()}
//           </Box>
//         </Stack>

//         {/* Contractors section */}
//         <MuiTypography variant="h3" sx={{ mb: 1.5, mt: 3 }}>
//           {Array.isArray(jobDetails.jobContractors) &&
//             jobDetails.jobContractors.length > 1
//             ? t("milestone.contractors")
//             : t("milestone.contractor")}
//         </MuiTypography>
//         {Array.isArray(jobDetails.jobContractors) &&
//           jobDetails.jobContractors.length > 0 && (
//             <Stack spacing={2}>
//               {jobDetails.jobContractors.map((jc) => {
//                 const user = allUsers.find(
//                   (u) => String(u.id) === String(jc.contractor.id)
//                 );
//                 const category = user?.category || jc.contractor.category;
//                 const categoryLabel = category
//                   ? formatCategory(category)
//                   : null;
//                 return (
//                   <Stack
//                     direction="row"
//                     alignItems="center"
//                     spacing={1}
//                     key={jc.contractor.id}
//                   >
//                     <Avatar
//                       src={
//                         jc.contractor.avatar
//                           ? jc.contractor.avatar.startsWith("http")
//                             ? jc.contractor.avatar
//                             : `https://useruploads-development.buildeezy.com/${jc.contractor.avatar}`
//                           : ""
//                       }
//                       alt="profile"
//                       sx={{ width: 48, height: 48, cursor: "pointer" }}
//                       onClick={() => {
//                         if (jc.contractor.id) {
//                           navigate(
//                             `/dashboard/view/${jc.contractor.id}/profile`
//                           );
//                         }
//                       }}
//                     />
//                     <Box>
//                       <MuiTypography
//                         variant="h6"
//                         className="text-ellipsis"
//                         sx={{
//                           maxWidth: { xs: 276, sm: 400 },
//                           fontWeight: 500,
//                           whiteSpace: "nowrap",
//                           fontSize: "0.8rem",
//                         }}
//                       >
//                         {jc.contractor.firstName} {jc.contractor.lastName}
//                       </MuiTypography>
//                       {categoryLabel && (
//                         <MuiTypography
//                           variant="subtitle2"
//                           className="text-ellipsis"
//                           sx={{
//                             maxWidth: { xs: 276, sm: 400 },
//                             fontSize: "0.75rem",
//                           }}
//                         >
//                           {categoryLabel}
//                         </MuiTypography>
//                       )}
//                     </Box>
//                   </Stack>
//                 );
//               })}
//             </Stack>
//           )}

//         {/* Add Talent Users */}
//         {Array.isArray(jobDetails["add-talent-users"]) &&
//           jobDetails["add-talent-users"].length > 0 && (
//             <Box sx={{ mt: 3 }}>
//               <MuiTypography variant="h6" sx={{ mb: 1.5 }}>
//                 {t("Talent Users")}
//               </MuiTypography>
//               {jobDetails["add-talent-users"].map((user) => (
//                 <Stack
//                   direction="row"
//                   alignItems="center"
//                   spacing={1}
//                   key={user.id}
//                   sx={{ mb: 1 }}
//                 >
//                   <Avatar
//                     src={
//                       user.avatar
//                         ? user.avatar.startsWith("http")
//                           ? user.avatar
//                           : `https://useruploads-development.buildeezy.com/${user.avatar}`
//                         : ""
//                     }
//                     alt="profile"
//                     sx={{
//                       width: 48,
//                       height: 48,
//                       cursor: "pointer",
//                     }}
//                     onClick={() => {
//                       if (user.id) {
//                         navigate(`/dashboard/view/${user.id}/profile`);
//                       }
//                     }}
//                   />
//                   <Box>
//                     <MuiTypography
//                       variant="h6"
//                       className="text-ellipsis"
//                       sx={{
//                         maxWidth: { xs: 276, sm: 400 },
//                         fontWeight: 500,
//                         whiteSpace: "nowrap",
//                         fontSize: "0.8rem",
//                       }}
//                     >
//                       {user.firstName} {user.lastName}
//                     </MuiTypography>
//                   </Box>
//                 </Stack>
//               ))}
//             </Box>
//           )}
//       </Stack>
//     </Box>
//   );
// }

// export default GeneralInformation;


import { Box, Stack, Divider, Avatar } from "@mui/material";
import MuiTypography from "../common/MuiTypography";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

// Utility to format category string
function formatCategory(category) {
  if (!category) return "";
  return category
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function GeneralInformation({ jobDetails, allUsers = [] }) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <Box sx={{ mt: 4, mb: 2 }}>
      <MuiTypography variant="h3" sx={{ fontWeight: 600, mb: 1.5 }}>
        {t("milestone.general_information")}
      </MuiTypography>
      <Divider sx={{ mb: 2 }} />
      <Stack spacing={3}>
        {/* Client section */}
        <MuiTypography variant="h3" sx={{ mb: 1.5 }}>
          {t("milestone.client")}
        </MuiTypography>
        <Stack direction="row" alignItems="center" spacing={1}>
          <Avatar
            src={
              jobDetails?.author?.avatar
                ? jobDetails.author.avatar.startsWith("http")
                  ? jobDetails.author.avatar
                  : `https://useruploads-development.buildeezy.com/${jobDetails.author.avatar}`
                : ""
            }
            alt="profile"
            sx={{ width: 48, height: 48, cursor: "pointer" }}
            onClick={() => {
              if (jobDetails?.author?.id) {
                navigate(`/dashboard/view/${jobDetails.author.id}/profile`);
              }
            }}
          />
          <Box>
            <MuiTypography
              variant="h6"
              className="text-ellipsis"
              sx={{
                maxWidth: { xs: 276, sm: 400 },
                fontWeight: 500,
                whiteSpace: "nowrap",
                fontSize: "0.8rem",
              }}
            >
              {jobDetails?.author?.firstName} {jobDetails?.author?.lastName}
            </MuiTypography>
            {/* Show client category if available */}
            {(() => {
              const user = allUsers.find(
                (u) => String(u.id) === String(jobDetails?.author?.id)
              );
              const category = user?.category || jobDetails?.author?.category;
              return category ? (
                <MuiTypography
                  variant="subtitle2"
                  className="text-ellipsis"
                  sx={{ maxWidth: { xs: 276, sm: 400 }, fontSize: "0.75rem" }}
                >
                  {formatCategory(category)}
                </MuiTypography>
              ) : null;
            })()}
          </Box>
        </Stack>

        {/* Contractors section */}
        <MuiTypography variant="h3" sx={{ mb: 1.5, mt: 3 }}>
          {Array.isArray(jobDetails.jobContractors) &&
            jobDetails.jobContractors.length > 1
            ? t("milestone.contractors")
            : t("milestone.contractor")}
        </MuiTypography>
        {Array.isArray(jobDetails.jobContractors) &&
          jobDetails.jobContractors.length > 0 && (
            <Stack spacing={2}>
              {jobDetails.jobContractors.map((jc) => {
                const user = allUsers.find(
                  (u) => String(u.id) === String(jc.contractor.id)
                );
                const category = user?.category || jc.contractor.category;
                const categoryLabel = category
                  ? formatCategory(category)
                  : null;
                return (
                  <Stack
                    direction="row"
                    alignItems="center"
                    spacing={1}
                    key={jc.contractor.id}
                  >
                    <Avatar
                      src={
                        jc.contractor.avatar
                          ? jc.contractor.avatar.startsWith("http")
                            ? jc.contractor.avatar
                            : `https://useruploads-development.buildeezy.com/${jc.contractor.avatar}`
                          : ""
                      }
                      alt="profile"
                      sx={{ width: 48, height: 48, cursor: "pointer" }}
                      onClick={() => {
                        if (jc.contractor.id) {
                          navigate(
                            `/dashboard/view/${jc.contractor.id}/profile`
                          );
                        }
                      }}
                    />
                    <Box>
                      <MuiTypography
                        variant="h6"
                        className="text-ellipsis"
                        sx={{
                          maxWidth: { xs: 276, sm: 400 },
                          fontWeight: 500,
                          whiteSpace: "nowrap",
                          fontSize: "0.8rem",
                        }}
                      >
                        {jc.contractor.firstName} {jc.contractor.lastName}
                      </MuiTypography>
                      {categoryLabel && (
                        <MuiTypography
                          variant="subtitle2"
                          className="text-ellipsis"
                          sx={{
                            maxWidth: { xs: 276, sm: 400 },
                            fontSize: "0.75rem",
                          }}
                        >
                          {categoryLabel}
                        </MuiTypography>
                      )}
                    </Box>
                  </Stack>
                );
              })}
            </Stack>
          )}

        {/* Add Talent Users */}
        {Array.isArray(jobDetails["add-talent-users"]) &&
          jobDetails["add-talent-users"].length > 0 && (
            <Box sx={{ mt: 3 }}>
              <MuiTypography variant="h6" sx={{ mb: 1.5 }}>
                {t("Talent Users")}
              </MuiTypography>
              {jobDetails["add-talent-users"].map((user) => (
                <Stack
                  direction="row"
                  alignItems="center"
                  spacing={1}
                  key={user.id}
                  sx={{ mb: 1 }}
                >
                  <Avatar
                    src={
                      user.avatar
                        ? user.avatar.startsWith("http")
                          ? user.avatar
                          : `https://useruploads-development.buildeezy.com/${user.avatar}`
                        : ""
                    }
                    alt="profile"
                    sx={{
                      width: 48,
                      height: 48,
                      cursor: "pointer",
                    }}
                    onClick={() => {
                      if (user.id) {
                        navigate(`/dashboard/view/${user.id}/profile`);
                      }
                    }}
                  />
                  <Box>
                    <MuiTypography
                      variant="h6"
                      className="text-ellipsis"
                      sx={{
                        maxWidth: { xs: 276, sm: 400 },
                        fontWeight: 500,
                        whiteSpace: "nowrap",
                        fontSize: "0.8rem",
                      }}
                    >
                      {user.firstName} {user.lastName}
                    </MuiTypography>
                  </Box>
                </Stack>
              ))}
            </Box>
          )}
      </Stack>
    </Box>
  );
}

export default GeneralInformation;
