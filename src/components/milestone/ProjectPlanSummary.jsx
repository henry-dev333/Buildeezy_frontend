import {
  Box,
  Divider,
  Stepper,
  Step,
  StepLabel,
  Chip,
  Stack,
  Button,
} from "@mui/material";
import MuiTypography from "../common/MuiTypography";

export default function ProjectPlanSummary({
  jobDetails,
  contractorTabs,
  showAddTalentButton = false,
  onAddTalent,
}) {
  // Calculate summary values
  const allMilestones = jobDetails.milestones || [];
  const paid = allMilestones
    .filter((m) => m.state === "completed")
    .reduce((sum, m) => sum + Number(m.amount || 0), 0);
  const waiting = allMilestones
    .filter((m) => m.state === "pending" || m.state === "active")
    .reduce((sum, m) => sum + Number(m.amount || 0), 0);
  const planned = allMilestones.reduce(
    (sum, m) => sum + Number(m.amount || 0),
    0
  );

  return (
    <Box sx={{ my: 2.5 }}>
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        mb={2}
      >
        <MuiTypography variant="h3" sx={{ fontWeight: 600, fontSize: "1rem" }}>
          Milestones
        </MuiTypography>
        {/* {showAddTalentButton && (
          <Button
            variant="outlined"
            onClick={onAddTalent}
            disabled={jobDetails?.state === "completed"}
            sx={{
              textTransform: "none",
              borderRadius: "8px",
              fontSize: "0.7rem",
              fontWeight: 600,
            }}
          >
            Add Talent
          </Button>
        )} */}
      </Stack>
      <Divider sx={{ mb: 2 }} />
      {contractorTabs.map((tab) => (
        <Box key={tab.contractor.id} sx={{ mb: 4 }}>
          <MuiTypography
            variant="h5"
            sx={{ mb: 2, fontWeight: 500, fontSize: "1rem" }}
          >
            {tab.contractor.firstName} {tab.contractor.lastName}
          </MuiTypography>
          <Stepper alternativeLabel activeStep={-1} sx={{ mb: 2 }}>
            {tab.milestones.map((m, idx) => (
              <Step key={m.id} completed={m.state === "completed"}>
                <StepLabel
                  StepIconComponent={() => {
                    const isCompleted = m.state === "completed";
                    const isActive = m.state === "active";
                    return (
                      <Box
                        sx={{
                          width: 24,
                          height: 24,
                          borderRadius: "50%",
                          bgcolor: isCompleted
                            ? "#7BA51C"
                            : isActive
                              ? "#fff"
                              : "#BDBDBD",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontWeight: 400,
                          fontSize: 12,
                          color: isCompleted
                            ? "#fff"
                            : isActive
                              ? "#7BA51C"
                              : "#757575",
                          border:
                            isActive && !isCompleted
                              ? "2px solid #7BA51C"
                              : "none",
                          transition: "all 0.2s",
                          marginBottom: "8px",
                        }}
                      >
                        {idx + 1}
                      </Box>
                    );
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      mt: 1,
                    }}
                  >
                    <MuiTypography
                      variant="h2"
                      sx={{ fontWeight: 500, mb: 2, textAlign: "center" }}
                    >
                      ${m.amount}
                    </MuiTypography>
                    <Chip
                      label={m.state === "completed" ? "Paid" : "Not Paid"}
                      color={m.state === "completed" ? undefined : "default"}
                      size="small"
                      sx={{
                        mt: 0.5,
                        fontSize: "0.75rem",
                        bgcolor:
                          m.state === "completed" ? "#7BA51C" : undefined,
                        color: m.state === "completed" ? "#fff" : undefined,
                      }}
                    />
                  </Box>
                </StepLabel>
              </Step>
            ))}
          </Stepper>
          {/* Contractor summary column */}
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 0.5,
              mt: 1,
              mb: 1,
            }}
          >
            <MuiTypography
              variant="h5"
              sx={{ fontWeight: 500, color: "text.secondary" }}
            >
              Paid:{" "}
              {tab.milestones
                .filter((m) => m.state === "completed")
                .reduce((sum, m) => sum + Number(m.amount || 0), 0)}
            </MuiTypography>
            <MuiTypography
              variant="h5"
              sx={{ fontWeight: 500, color: "text.secondary" }}
            >
              Not Paid:{" "}
              {tab.milestones
                .filter((m) => m.state !== "completed")
                .reduce((sum, m) => sum + Number(m.amount || 0), 0)}
            </MuiTypography>
            <MuiTypography
              variant="h5"
              sx={{ fontWeight: 500, color: "text.secondary" }}
            >
              Budget:{" "}
              {tab.milestones.reduce(
                (sum, m) => sum + Number(m.amount || 0),
                0
              )}
            </MuiTypography>
          </Box>
        </Box>
      ))}
      <Divider sx={{ mb: 2 }} />
      <Box sx={{ mb: 2 }}>
        <MuiTypography variant="subtitle1" sx={{ fontWeight: 500 }}>
          Overall Paid: {paid}
        </MuiTypography>
        <MuiTypography variant="subtitle1" sx={{ fontWeight: 500 }}>
          Overall Waiting to Pay: {waiting}
        </MuiTypography>
        <MuiTypography variant="subtitle1" sx={{ fontWeight: 500 }}>
          Overall Planned Budget: {planned}
        </MuiTypography>
      </Box>
    </Box>
  );
}
