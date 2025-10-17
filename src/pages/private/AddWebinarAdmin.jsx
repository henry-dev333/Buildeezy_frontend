import { useEffect, useRef, useState } from "react";
import { Box, useMediaQuery, useTheme, Tabs, Tab } from "@mui/material";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useLocation } from "react-router-dom";
import { cloneDeep, isArray } from "lodash";

import {
  setAddWebinarData,
  setAddWebinarDataValue,
  setWebinarResponse,
} from "../../redux/webinarSlice";
import {
  SETUP_QUESTIONS,
  AD_QUESTIONS,
  DESIGN_QUESTIONS,
} from "../../utils/constants/webinar";
import { ROUTES } from "../../utils/constants/route";
import QuestionSkeleton from "../../components/skeleton/QuestionSkeleton";
import { setAlert, setLoading } from "../../redux/configSlice";
import { ALERT_TYPE } from "../../utils/constants/config";
import {
  editWebinarUrl,
  getUserCategoriesByTypeUrl,
  addWebinarUrl,
  getSingleWebinar,
  postAdUrl,
  getAllWebinars,
} from "../../apis/apiEndPoints";
import { FIELD_TYPES } from "../../utils/constants/login";
import dayjs from "dayjs";
import MuiTabPanel from "../../components/common/MuiTabPanel";
import MuiTypography from "../../components/common/MuiTypography";
import DesktopDesignTab from "../../components/addWebinar/DesktopDesignTab";
import DesktopAddWebinar from "../../components/addWebinar/DesktopAddWebinar";
import MobileAddWebinar from "../../components/addWebinar/MobileAddWebinar";
import PreviewWebinarDetails from "../../components/previewWebinarDetails";
import SpinnerLoader from "../../components/common/SpinnerLoader";
import { IP_LOCAL_DATA, USER_DATA } from "../../utils/constants/auth";
import { getLocalStorage } from "../../utils/localStorageUtils";
import { useSearchParams } from "react-router-dom";
import DesktopPostAd from "../../components/postAd/DesktopPostAd";
import {
  setAdsResponse,
  setPostAdData,
  setPostAdDataValue,
} from "../../redux/adSlice";
import { useMemo } from "react";
import { debounce } from "lodash";
import SubmitButton from "../../components/common/SubmitButton";
import MobileSetUpWebinar from "../../components/addWebinar/MobileSetUpWebinar";
import DesktopSetUpWebinarAdmin from "../../components/addWebinar/DesktopSetUpWebinarAdmin";
import DesktopAddWebinarAdmin from "../../components/addWebinar/DesktopAddWebinarAdmin";
import DesktopDesignTabAdmin from "../../components/addWebinar/DesktopDesignTabAdmin";
import MobileDesignTabWebinar from "../../components/addWebinar/MobileDesignTabWebinar";
import MobileSetUpWebinarAdmin from "../../components/addWebinar/MobileSetUpWebinarAdmin";
import MobileAddWebinarAdmin from "../../components/addWebinar/MobileAddWebinarAdmin";
import MobileDesignTabWebinarAdmin from "../../components/addWebinar/MobileDesignTabWebinarAdmin";

function AddWebinarAdmin({ adId = "", isReactivated = false }) {
  // Utility to generate all UTC time zones (including offsets with minutes)
  function getUTCOptions() {
    const options = [];
    const minuteOffsets = [0, 15, 30, 45];
    for (let i = -12; i <= 14; i++) {
      for (let m of minuteOffsets) {
        if ((i === 14 && m !== 0) || (i === -12 && m !== 0)) continue;
        if (i === 0 && (m === 15 || m === 45)) continue;
        const sign = i < 0 ? "-" : "+";
        const hours = Math.abs(i).toString().padStart(2, "0");
        const minutes = m.toString().padStart(2, "0");
        options.push({
          id: `UTC${sign}${hours}:${minutes}`,
          label: `UTC${sign}${hours}:${minutes}`,
        });
      }
    }
    return options;
  }

  const ipLocation = JSON?.parse(getLocalStorage(IP_LOCAL_DATA));
  const [showPreview, setShowPreview] = useState(false);
  const user = JSON?.parse(getLocalStorage(USER_DATA));
  const [searchParams] = useSearchParams();
  const id = searchParams.get("id");
  const [isEdit, setIsEdit] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const webinarId = location?.state?.webinarId;
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("lg"));
  const [upcomingWebinar, setUpcomingWebinar] = useState({});
  const [webinars, setWebinars] = useState([]);
  const [participants, setParticipants] = useState(0);
  const [duration, setDuration] = useState(0);
  const prevValues = useRef({ participants: 0, duration: 0 });
  const [openSubmitDialog, setOpenSubmitDialog] = useState(false);

  const totalParticipantMinutes = participants * duration;
  const { postAdData } = useSelector((state) => state.ad);
  const { addWebinarData } = useSelector((state) => state.webinar);
  const [spinerloading, setSpinerLoading] = useState(false);
  const { loading } = useSelector((state) => state.config);
  const [page, setPage] = useState(0);
  const [webinarDetails, setWebinarDetails] = useState(null);
  const [adDetails, setAdDetails] = useState(null);

  const [setupField, setSetupField] = useState([]);
  const [webinarField, setWebinarField] = useState([]);
  const [designField, setDesignField] = useState([]);
  const [singleWebinar, setSingleWebinar] = useState({});
  const [adField, setAdField] = useState([]);
  const [lastChangedFieldId, setLastChangedFieldId] = useState("");

  useEffect(() => {
    if (location.state?.fromSuccess && id) {
      localStorage.removeItem('webinarFormState');
      getSingleWebinar(id)
        .then((response) => {
          if (!response?.data || Object.keys(response.data).length === 0) {
            dispatch(
              setAlert({
                show: true,
                type: ALERT_TYPE.error,
                message: 'No webinar data found. Please contact support.',
              })
            );
            return;
          }
          setIsEdit(true);
          setSingleWebinar(response?.data);
          setParticipants(response?.data?.totalParticipants);
          setDuration(response?.data?.totalDurationInMinutes);
          const updatedFormData = SingleMapWebinarDetailObj(
            response?.data,
            addWebinarData
          );
          dispatch(setAddWebinarData(updatedFormData));
        })
        .catch((error) => {
          dispatch(
            setAlert({
              show: true,
              type: ALERT_TYPE.error,
              message: error?.message || 'Failed to fetch webinar',
            })
          );
        });
    }
  }, [location.state, id]);

  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    const tabParam = urlParams.get("tab");

    if (tabParam && !isNaN(parseInt(tabParam))) {
      setActiveTab(parseInt(tabParam));
    } else if (isEdit) {
      setActiveTab(1);
    }
  }, [location.search, location.state, isEdit]);

  const [hasLoadedProfessionalTypes, setHasLoadedProfessionalTypes] = useState(false);

  const currentAdType = addWebinarData.find((field) => field.id === "adType")?.value;
  const currentCallToAction = addWebinarData.find((field) => field.id === "callToAction")?.value;

  useEffect(() => {
    if (isReactivated) {
      setWebinarField([postAdData[3]]);
    } else {
      const basicFields = postAdData.filter(
        (field) =>
          !DESIGN_QUESTIONS.some((designField) => designField.id === field.id) &&
          (!field.show || field.show({ adType: currentAdType }))
      );
      const designFields = postAdData.filter(
        (field) =>
          DESIGN_QUESTIONS.some((designField) => designField.id === field.id) &&
          (!field.show || field.show({ adType: currentAdType }))
      );

      if (currentAdType === "learningSolution") {
        const callToActionField = designFields.find((field) => field.id === "callToAction");
        const displayOnDashboardField = designFields.find((field) => field.id === "displayOnDashboard");
        if (callToActionField) {
          const callToActionWithTitle = {
            ...callToActionField,
            title: t("ad.design.callToAction.title"),
            label: t("ad.design.callToAction.title"),
            placeholder: t("ad.design.callToAction.placeholder"),
            options: [
              {
                id: "contact_only",
                label: t("ad.design.callToAction.options.contact_only"),
              },
            ],
          };
          basicFields.push(callToActionWithTitle);
        }
        if (displayOnDashboardField) {
          basicFields.push(displayOnDashboardField);
        }
        setDesignField([]);
      } else {
        const callToActionField = postAdData.find((field) => field.id === "callToAction");
        if (callToActionField && !designFields.some((field) => field.id === "callToAction")) {
          designFields.push({
            ...callToActionField,
            show: () => true,
            options: [
              {
                id: "register",
                label: t("ad.design.callToAction.options.register"),
              },
            ],
          });
        }
        setDesignField(designFields);
      }
      setWebinarField(basicFields);
    }
  }, [isReactivated, postAdData, currentAdType, t]);

  useEffect(() => {
    if (!isEdit) {
      const initializedDesignQuestions = DESIGN_QUESTIONS.map((question) => ({
        ...question,
        value:
          question.defaultValue ||
          question.value ||
          (question.type === FIELD_TYPES.multipleSelect ? [] : ""),
      }));

      const initializedSetupQuestions = SETUP_QUESTIONS.map((question) => {
        if (question.id === "timeZone") {
          return {
            ...question,
            options: getUTCOptions(),
            value: question.defaultValue || question.value || "UTC+00:00",
          };
        }
        return {
          ...question,
          value:
            question.defaultValue ||
            question.value ||
            (question.type === FIELD_TYPES.multipleSelect ? [] : ""),
        };
      });

      const webinarTypeFromNav = location.state?.type;
      const initializedWebinarQuestions = AD_QUESTIONS.map((question) => {
        if (question.id === "adType" && webinarTypeFromNav) {
          return {
            ...question,
            value: webinarTypeFromNav,
          };
        }
        return {
          ...question,
          value:
            question.defaultValue ||
            question.value ||
            (question.type === FIELD_TYPES.multipleSelect ? [] : ""),
        };
      });

      dispatch(
        setAddWebinarData([
          ...initializedSetupQuestions,
          ...initializedWebinarQuestions,
          ...initializedDesignQuestions,
        ])
      );
    }
  }, [dispatch, isEdit, location.state]);

  useEffect(() => {
    if (isReactivated) {
      setWebinarField([addWebinarData[3]]);
    } else {
      const setupFields = addWebinarData.filter((field) =>
        SETUP_QUESTIONS.some((setupField) => setupField.id === field.id)
      );

      let basicFields = addWebinarData.filter(
        (field) =>
          !DESIGN_QUESTIONS.some((designField) => designField.id === field.id) &&
          !SETUP_QUESTIONS.some((setupField) => setupField.id === field.id) &&
          (!field.show ||
            field.show({ adType: currentAdType }) ||
            field.show({ callToAction: currentCallToAction }))
      );

      basicFields = basicFields.map((field) => {
        const correspondingSetupField = setupFields.find(
          (sf) => (sf.label || sf.title) === (field.label || field.title)
        );

        if (correspondingSetupField) {
          return { ...field, value: correspondingSetupField.value };
        }

        return field;
      });

      const designFields = addWebinarData.filter(
        (field) =>
          DESIGN_QUESTIONS.some((designField) => designField.id === field.id) &&
          (!field.show ||
            field.show({ adType: currentAdType }) ||
            field.show({ callToAction: currentCallToAction }))
      );

      if (currentAdType === "learningSolution") {
        const callToActionField = designFields.find((field) => field.id === "callToAction");
        const displayOnDashboardField = designFields.find((field) => field.id === "displayOnDashboard");
        if (callToActionField) {
          const callToActionWithTitle = {
            ...callToActionField,
            title: t("webinar.design.callToAction.title"),
            label: t("webinar.design.callToAction.title"),
            placeholder: t("webinar.design.callToAction.placeholder"),
            options: [
              {
                id: "contact_only",
                label: t("ad.design.callToAction.options.contact_only"),
              },
            ],
          };
          basicFields.push(callToActionWithTitle);
        }
        if (displayOnDashboardField) {
          basicFields.push(displayOnDashboardField);
        }
        setDesignField([]);
      } else {
        const callToActionField = addWebinarData.find((field) => field.id === "callToAction");
        if (callToActionField && !designFields.some((field) => field.id === "callToAction")) {
          designFields.push({
            ...callToActionField,
            show: () => true,
            options: [
              {
                id: "register",
                label: t("ad.design.callToAction.options.register"),
              },
            ],
          });
        }
        setDesignField(designFields);
      }
      setWebinarField(basicFields);
      setSetupField(setupFields);
    }
  }, [isReactivated, addWebinarData, currentAdType, t]);

  async function getProfessionalTypes() {
    try {
      const audienceField = addWebinarData.find((question) => question.id === "audience");
      if (!audienceField?.value?.length) {
        return;
      }
      const response = await getUserCategoriesByTypeUrl(audienceField.value.join(","));
      const newAddWebinarData = cloneDeep(addWebinarData);
      const findIndex = newAddWebinarData.findIndex((question) => question.id === "professionalType");
      if (findIndex !== -1) {
        newAddWebinarData[findIndex].options = response.data.data;
        if (audienceField?.value?.length === 4) {
          const responseData = response.data.data;
          if (Array.isArray(responseData)) {
            const ids = responseData.map((item) => item.id);
            newAddWebinarData[findIndex].value = ids;
            dispatch(setAddWebinarData(newAddWebinarData));
          }
        }
        dispatch(setAddWebinarData(newAddWebinarData));
      }
    } catch (err) {
      dispatch(
        setAlert({
          show: true,
          type: ALERT_TYPE.error,
          message: err.message,
        })
      );
    } finally {
      dispatch(setLoading(false));
    }
  }

  useEffect(() => {
    const audienceField = addWebinarData.find((question) => question.id === "audience");

    if (
      !hasLoadedProfessionalTypes &&
      audienceField?.value?.length > 0 &&
      !audienceField.value.every((item) => item === "client")
    ) {
      getProfessionalTypes();
      setHasLoadedProfessionalTypes(true);
    }
  }, [addWebinarData, hasLoadedProfessionalTypes]);

  function handlePageChange(e, pageValue) {
    setPage(pageValue - 1);
  }

  function goToPreviousStep() {
    if (page > 0) {
      setPage((prevState) => prevState - 1);
    }
  }

  function goToNextStep() {
    setPage((prevState) => prevState + 1);
  }

  function onValueChange(id, value) {
    dispatch(setAddWebinarDataValue({ id, value }));
  }

  function onDateValueChange(id, value, index) {
    const newAddWebinarData = cloneDeep(addWebinarData);
    const fieldIndex = newAddWebinarData.findIndex((el) => el.id === id);
    if (fieldIndex === -1) return;
    const field = newAddWebinarData[fieldIndex];

    const normalize = (v) => {
      if (typeof v === "string") return v;
      if (v?.utcDateTime) return v.utcDateTime;
      const parsed = dayjs(v);
      return parsed.isValid() ? parsed.toISOString() : v;
    };

    if (field?.child?.data && Array.isArray(field.child.data)) {
      field.child.data = [...field.child.data];
      const existing = field.child.data[index]?.value;
      const normalized = normalize(value);

      if (existing === normalized) return;

      field.child.data[index] = {
        ...field.child.data[index],
        value: normalized,
      };

      if (index === 3 && normalized) {
        field.value = normalized;
      }

      if (index === 4 && value) {
        field.value = value.timezone || value;
      }
    } else {
      const normalized = normalize(value);
      if (field.value === normalized) return;
      field.value = normalized;
    }

    dispatch(setAddWebinarData(newAddWebinarData));
  }

  const processUrl = (url) => {
    if (typeof url === "string" && url.includes("https:")) {
      return url.split("/").slice(-2).join("/");
    }
    return url;
  };

  function calculateEndDate(value) {
    const today = dayjs();
    let endDate;

    switch (value) {
      case "oneDay":
        endDate = today.add(1, "day");
        break;
      case "oneWeek":
        endDate = today.add(7, "day");
        break;
      case "oneMonth":
        endDate = today.add(30, "day");
        break;
      case "pickADate":
        endDate = today.add(30, "day");
        break;
      default:
        endDate = today.add(30, "day");
    }

    return endDate.format("YYYY-MM-DD");
  }

  function mapAdObject() {
    const mappedFields = addWebinarData.map((item) => {
      let itemValue = item.value;

      if (
        Array.isArray(itemValue) &&
        !(
          item.id === "audience" ||
          item.id === "professionalType" ||
          item.id === "documents" ||
          item.id === "faq"
        )
      ) {
        itemValue = itemValue.join(",");
      }

      if (item.type === FIELD_TYPES.upload && item.id !== "documents") {
        itemValue = isArray(item.value)
          ? item.value.map((docUrl) => processUrl(docUrl))
          : processUrl(item.value);
      }

      if (item.id === "duration") {
        const startDate = item.child?.data?.[0]?.value || dayjs().format("YYYY-MM-DD");
        const endDate = item.child?.data?.[1]?.value || calculateEndDate(item.value);
        const adDurationInDays = dayjs(endDate).diff(dayjs(startDate), "day");

        return {
          duration: item.value,
          startAt: startDate,
          expireAt: endDate,
          adDurationInDays: adDurationInDays,
        };
      }

      if (item.id === "displayOnDashboard") {
        return {
          displayOnDashboard: itemValue === "yes",
        };
      }

      return {
        [item.id]:
          Array.isArray(itemValue) &&
            (item.id === "audience" ||
              item.id === "professionalType" ||
              item.id === "documents" ||
              item.id === "faq")
            ? itemValue
            : (itemValue || "").toString(),
      };
    });

    const mergedFields = Object.assign({}, ...mappedFields);

    const finalAdObject = {
      ...mergedFields,
      isActive: true,
      state: "active",
      status: "active",
      active: true,
      published: true,
      visible: true,
      displayOnDashboard:
        mergedFields.displayOnDashboard !== undefined
          ? mergedFields.displayOnDashboard
          : true,
      isPublished: true,
      isVisible: true,
      canReactivate: false,
      isExpired: false,
      visibility: {
        isActive: true,
        state: "active",
        status: "active",
        active: true,
        published: true,
        visible: true,
      },
    };

    setAdDetails(finalAdObject);
    return finalAdObject;
  }

  function mapWebinarDetailObj() {
    const mappedFields = addWebinarData.map((item) => {
      let itemValue = item.value;

      if (
        Array.isArray(itemValue) &&
        !(
          item.id === "audience" ||
          item.id === "professionalType" ||
          item.id === "documents" ||
          item.id === "faq"
        )
      ) {
        itemValue = itemValue.join(",");
      }

      if (item.type === FIELD_TYPES.upload && item.id !== "documents") {
        itemValue = isArray(item.value)
          ? item.value.map((docUrl) => processUrl(docUrl))
          : processUrl(item.value);
      }

      if (item.id === "duration") {
        const startDate = item.child?.data?.[0]?.value || dayjs().format("YYYY-MM-DD");
        const endDate = item.child?.data?.[1]?.value || calculateEndDate(item.value);
        const adDurationInDays = dayjs(endDate).diff(dayjs(startDate), "day");

        return {
          duration: item.value,
          startAt: startDate,
          expireAt: endDate,
          adDurationInDays: adDurationInDays,
        };
      }

      if (item.id === "callToAction") {
        return {
          state: String(itemValue || ""),
        };
      }

      if (item.id === "displayOnDashboard") {
        return {
          displayOnDashboard: itemValue === "yes",
        };
      }

      return {
        [item.id]:
          Array.isArray(itemValue) &&
            (item.id === "audience" ||
              item.id === "professionalType" ||
              item.id === "documents" ||
              item.id === "faq")
            ? itemValue
            : (itemValue || "").toString(),
      };
    });

    const mergedFields = Object.assign({}, ...mappedFields);

    const finalWebinarObject = {
      ...mergedFields,
      isActive: true,
      state: "active",
      status: "active",
      active: true,
      published: true,
      visible: true,
      displayOnDashboard:
        mergedFields.displayOnDashboard !== undefined
          ? mergedFields.displayOnDashboard
          : true,
      isPublished: true,
      isVisible: true,
      canReactivate: false,
      isExpired: false,
      visibility: {
        isActive: true,
        state: "active",
        status: "active",
        active: true,
        published: true,
        visible: true,
      },
    };

    setWebinarDetails(finalWebinarObject);
    return finalWebinarObject;
  }

  function SingleMapWebinarDetailObj(responseData, addWebinarData) {
    const fieldMapping = {
      approach: "agenda",
      audience: "audienceTypes",
      banner: "banner",
      businessName: "businessName",
      callToAction: "callToAction",
      documents: "assets",
      faq: "faqs",
      font: "fontStyle",
      id: "callId",
      logo: "brandLogo",
      professionalType: "professions",
      setupAdType: "type",
      setupDate: "startDate",
      timeZone: "timeZone",
      setupDescription: "description",
      setupHeadline: "title",
      theme: "theme",
      url: "callToActionUrl",
    };

    return addWebinarData.map((field) => {
      const responseKey = fieldMapping[field.id];
      return {
        ...field,
        value: responseKey ? responseData[responseKey] || "" : field.value,
      };
    });
  }

  useEffect(() => {
    if (!id) return;

    async function getSingleWebinarData() {
      try {
        const response = await getSingleWebinar(id);
        setIsEdit(true);
        setSingleWebinar(response?.data);
        setParticipants(response?.data?.totalParticipants);
        setDuration(response?.data?.totalDurationInMinutes);
        const updatedFormData = SingleMapWebinarDetailObj(
          response?.data,
          addWebinarData
        );
        dispatch(setAddWebinarData(updatedFormData));
      } catch (error) {
        dispatch(
          setAlert({
            show: true,
            type: ALERT_TYPE.error,
            message: error?.message || "Failed to fetch webinar",
          })
        );
      }
    }

    getSingleWebinarData();
  }, [id]);

  async function addWebinar(webinarDetails) {
    setSpinerLoading(true);
    try {
      const processedDetails = JSON.parse(JSON.stringify(webinarDetails));

      // Normalize array fields
      const arrayFields = ["audience", "professionalType", "documents", "faq"];
      arrayFields.forEach((field) => {
        if (field in processedDetails) {
          const value = processedDetails[field];
          processedDetails[field] = Array.isArray(value)
            ? value
            : value
              ? [value]
              : [];
        }
      });

      // Default ad type if missing
      if (!processedDetails.adType) {
        console.warn("No adType specified, defaulting to 'promotional'");
        processedDetails.adType = "promotional";
      }

      // Clean up scalar values but preserve arrays and objects
      Object.keys(processedDetails).forEach((key) => {
        const value = processedDetails[key];
        if (arrayFields.includes(key)) return; // skip arrays

        if (value === null || value === undefined) {
          delete processedDetails[key]; // don't send undefined/null
        } else if (typeof value === "boolean") {
          processedDetails[key] = value.toString();
        } else if (typeof value !== "object") {
          processedDetails[key] = value.toString();
        }
      });

      // Helper to extract URL if value is object (like File or custom object)
      const getUrlString = (val) => {
        if (!val) return "";
        if (typeof val === "string") return val;
        if (typeof val === "object") {
          // If your upload logic stores { url: "..." } or { path: "..." }
          return val.url || val.path || "";
        }
        return "";
      };

      // Build final payload
      const payload = {
        type: processedDetails?.setupAdType || "promotional",
        title: processedDetails?.setupHeadline || "",
        description: processedDetails?.setupDescription || "",
        startDate: processedDetails?.setupDate || "",
        timeZone: processedDetails?.timeZone || "UTC",
        audienceTypes: processedDetails?.audience || [],
        professions: processedDetails?.professionalType || [],
        assets: (processedDetails?.documents || []).map(getUrlString),
        businessName: processedDetails?.businessName || "",
        brandLogo: getUrlString(processedDetails?.logo),
        adDurationInDays: Number(processedDetails?.adDurationInDays) || 0,
        banner: getUrlString(processedDetails?.banner),
        theme: processedDetails?.theme || "",
        fontStyle: processedDetails?.fontStyle || "",
        agenda: processedDetails?.approach || "",
        faqs: processedDetails?.faq || [],
        callToAction: processedDetails?.callToAction || "",
        callToActionUrl: processedDetails?.url || "",
      };

      const mappedAdDetails = mapAdObject();
      const jobPayload = {
        data: {
          type: "create_advertisement",
          adType: mappedAdDetails?.setupAdType,
          webinar: { id: webinarId },
          headline: mappedAdDetails?.setupHeadline,
          description: mappedAdDetails?.setupDescription,
          audience: mappedAdDetails?.audience,
          professionalType: mappedAdDetails?.professionalType,
          documents: mappedAdDetails?.documents,
          businessName: mappedAdDetails?.businessName,
          logo: mappedAdDetails?.logo,
          duration: +mappedAdDetails?.adDurationInDays,
          startAt: mappedAdDetails?.startAt,
          expireAt: mappedAdDetails?.expireAt,
          banner: mappedAdDetails?.banner,
          theme: mappedAdDetails?.theme,
          font: mappedAdDetails?.fontStyle,
          approach: mappedAdDetails?.approach,
          faq: mappedAdDetails?.faq,
          callToAction: mappedAdDetails?.callToAction,
          url: mappedAdDetails?.url,
          isActive: true,
          state: "active",
          status: "active",
          active: true,
          published: true,
          visible: true,
          displayOnDashboard:
            mappedAdDetails.displayOnDashboard !== undefined
              ? mappedAdDetails.displayOnDashboard
              : true,
          isPublished: true,
          isVisible: true,
          canReactivate: false,
          isExpired: false,
          visibility: {
            isActive: true,
            state: "active",
            status: "active",
            active: true,
            published: true,
            visible: true,
          },
        },
      };

      if (isEdit) {
        const response = await postAdUrl(jobPayload);
        dispatch(setAdsResponse(response?.data?.data));

        dispatch(
          setAlert({
            show: true,
            type: ALERT_TYPE.success,
            message: t("webinar.webinar_updated_successfully"),
          })
        );

        // Navigate after successful update
        setTimeout(() => {
          navigate("/" + ROUTES.dashboard);
        }, 1500);
      } else {
        const response = await addWebinarUrl(payload);
        dispatch(setWebinarResponse(response?.data));

        dispatch(
          setAlert({
            show: true,
            type: ALERT_TYPE.success,
            message: t("webinar.webinar_saved_successfully"),
          })
        );

        // Navigate after successful creation
        setTimeout(() => {
          navigate("/" + ROUTES.dashboard);
        }, 1500);
      }
    } catch (err) {
      console.error("Error posting ad:", err);
      dispatch(
        setAlert({
          show: true,
          type: ALERT_TYPE.error,
          message: err.message,
        })
      );
    } finally {
      setSpinerLoading(false);
    }
  }

  function onSubmit() {
    addWebinar(webinarDetails);
    setOpenSubmitDialog(false);
  }

  function handlePreview() {
    const built = mapWebinarDetailObj();

    try {
      const final = built || {};
      final.layout = final.layout || {};

      const themeFromAddData = addWebinarData?.find((f) => f.id === "theme")?.value;
      const fontFromAddData = addWebinarData?.find((f) => f.id === "font")?.value;

      const themeField =
        themeFromAddData || designField.find((f) => f.id === "theme")?.value;
      const fontField = fontFromAddData || designField.find((f) => f.id === "font")?.value;

      if (themeField) {
        final.layout.theme = themeField;
      }
      if (fontField) {
        final.layout = final.layout || {};
        final.layout.font = fontField;
        final.font = final.font || fontField;
      }

      setWebinarDetails(final);
    } catch (err) {
      // fallback
    }

    setShowPreview(true);
  }

  function onWebinarPreview() {
    const currentAdType = addWebinarData.find(
      (field) => field.id === "adType"
    )?.value;

    const blankDataIndex = addWebinarData.findIndex(
      (question) =>
        question.required &&
        (!question.show || question.show({ adType: currentAdType })) &&
        (!question.value ||
          question.value.length === 0 ||
          (question.child &&
            question.value === "pickADate" &&
            (!question.child.data[0].value || !question.child.data[1].value)))
    );

    if (blankDataIndex !== -1) {
      setPage(isReactivated ? 0 : blankDataIndex);
      return;
    }
    handlePreview();
  }

  function onEdit() {
    setShowPreview(false);
  }

  function validateFieldsBefore(fields) {
    const missingField = fields.find((field) => {
      if (field.show && !field.show({ adType: currentAdType })) return false;

      const isRequired = typeof field?.validation?.required === "function"
        ? field.validation.required({ adType: currentAdType })
        : field?.validation?.required || field?.required;

      if (!isRequired) return false;

      const val = field?.value;

      if (val === undefined || val === null) return true;
      if (Array.isArray(val) && val.length === 0) return true;
      if (typeof val === "string" && val.trim() === "") return true;

      if (field.child && field.value === "pickADate") {
        const child0 = field.child.data?.[0]?.value;
        const child1 = field.child.data?.[1]?.value;
        if (!child0 || !child1) return true;
      }

      return false;
    });

    if (missingField) {
      dispatch(
        setAlert({
          show: true,
          type: ALERT_TYPE.error,
          message: t(
            "webinar.please_fill_required",
            `Please fill the required field: ${missingField.label || missingField.title}`
          ),
        })
      );
      return false;
    }

    return true;
  }

  const handleTabChange = (event, newValue) => {
    if (newValue === 1) {
      if (!validateFieldsBefore(setupField)) return;
    }

    if (newValue === 2) {
      if (!validateFieldsBefore(webinarField)) return;
    }

    setActiveTab(newValue);
  };

  const WEBINAR_FORM_KEY = "webinarFormState";

  useEffect(() => {
    const saved = localStorage.getItem(WEBINAR_FORM_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.addWebinarData) dispatch(setAddWebinarData(parsed.addWebinarData));
      if (parsed.participants !== undefined) setParticipants(parsed.participants);
      if (parsed.duration !== undefined) setDuration(parsed.duration);
      if (parsed.activeTab !== undefined) setActiveTab(parsed.activeTab);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(WEBINAR_FORM_KEY, JSON.stringify({
      addWebinarData,
      participants,
      duration,
      activeTab
    }));
  }, [addWebinarData, participants, duration, activeTab]);

  function mapAdDetailObj() {
    const mappedFields = postAdData.map((item) => {
      let itemValue = item.value;

      if (
        Array.isArray(itemValue) &&
        !(
          item.id === "audience" ||
          item.id === "professionalType" ||
          item.id === "documents" ||
          item.id === "faq"
        )
      ) {
        itemValue = itemValue.join(",");
      }

      if (item.type === FIELD_TYPES.upload && item.id !== "documents") {
        itemValue = isArray(item.value)
          ? item.value.map((docUrl) => processUrl(docUrl))
          : processUrl(item.value);
      }

      if (item.id === "duration") {
        const startDate = item.child?.data?.[0]?.value || dayjs().format("YYYY-MM-DD");
        const endDate = item.child?.data?.[1]?.value || calculateEndDate(item.value);

        return {
          duration: item.value,
          startAt: startDate,
          expireAt: endDate,
        };
      }

      if (item.id === "callToAction") {
        return {
          state: String(itemValue || ""),
        };
      }

      if (item.id === "displayOnDashboard") {
        return {
          displayOnDashboard: itemValue === "yes",
        };
      }

      return {
        [item.id]:
          Array.isArray(itemValue) &&
            (item.id === "audience" ||
              item.id === "professionalType" ||
              item.id === "documents" ||
              item.id === "faq")
            ? itemValue
            : (itemValue || "").toString(),
      };
    });

    const mergedFields = Object.assign({}, ...mappedFields);

    const finalAdObject = {
      ...mergedFields,
      isActive: true,
      state: "active",
      status: "active",
      active: true,
      published: true,
      visible: true,
      displayOnDashboard:
        mergedFields.displayOnDashboard !== undefined
          ? mergedFields.displayOnDashboard
          : true,
      isPublished: true,
      isVisible: true,
      canReactivate: false,
      isExpired: false,
      visibility: {
        isActive: true,
        state: "active",
        status: "active",
        active: true,
        published: true,
        visible: true,
      },
    };

    setAdDetails(finalAdObject);
    return finalAdObject;
  }

  const selectedProfessions = useMemo(() => {
    return (
      webinarField.find((item) => item.id === "professionalType")?.value || []
    );
  }, [webinarField]);

  const startAt = useMemo(() => {
    return (
      webinarField
        .find((item) => item.id === "duration")
        ?.child?.data?.find((item) => item.id === "startAt")?.value || ""
    );
  }, [webinarField]);

  const expireAt = useMemo(() => {
    return (
      webinarField
        .find((item) => item.id === "duration")
        ?.child?.data?.find((item) => item.id === "expireAt")?.value || ""
    );
  }, [webinarField]);

  function onValueAdsChange(id, value) {
    setLastChangedFieldId(id);

    if (id === "audience") {
      dispatch(setPostAdDataValue({ id, value }));

      if (value.length === 4) {
        const professionalTypeItem = postAdData.find(
          (item) => item.id === "professionalType"
        );

        if (
          professionalTypeItem &&
          Array.isArray(professionalTypeItem.options)
        ) {
          const allIds = professionalTypeItem.options.map((opt) => opt.id);
          dispatch(
            setPostAdDataValue({ id: "professionalType", value: allIds })
          );
        }
      } else {
        dispatch(setPostAdDataValue({ id: "professionalType", value: [] }));
      }
    } else {
      dispatch(setPostAdDataValue({ id, value }));
    }
  }

  function onDateValueAdsChange(id, value, index) {
    setLastChangedFieldId(id);
    const newPostAdData = cloneDeep(postAdData);
    const fieldIndex = newPostAdData.findIndex((el) => el.id === id);
    if (fieldIndex === -1) return;

    const normalize = (v) => {
      if (typeof v === "string") return v;
      if (v?.utcDateTime) return v.utcDateTime;
      const parsed = dayjs(v);
      return parsed.isValid() ? parsed.toISOString() : v;
    };

    const currentVal = newPostAdData[fieldIndex]?.child?.data?.[index]?.value;
    const normalized = normalize(value);

    if (currentVal === normalized) return;

    if (index === 0) {
      if (newPostAdData[fieldIndex].child?.data?.[index + 1]) {
        newPostAdData[fieldIndex].child.data[index + 1] = {
          ...newPostAdData[fieldIndex].child.data[index + 1],
          value: "",
        };
      }
    }

    if (newPostAdData[fieldIndex].child?.data?.[index]) {
      newPostAdData[fieldIndex].child.data[index] = {
        ...newPostAdData[fieldIndex].child.data[index],
        value: normalized,
      };
    } else {
      newPostAdData[fieldIndex].child = newPostAdData[fieldIndex].child || { data: [] };
      newPostAdData[fieldIndex].child.data[index] = { ...(newPostAdData[fieldIndex].child.data[index] || {}), value: normalized };
    }

    dispatch(setPostAdData(newPostAdData));
  }

  function onDateValueWebinarChange(id, value, index) {
    setLastChangedFieldId(id);
    const newWebinarData = cloneDeep(addWebinarData);
    const fieldIndex = newWebinarData.findIndex((el) => el.id === id);
    if (index === 0) {
      newWebinarData[fieldIndex].child.data[index + 1].value = "";
    }
    newWebinarData[fieldIndex].child.data[index].value = value;
    dispatch(setAddWebinarData(newWebinarData));
  }

  useEffect(() => {
    const syncValues = () => {
      const sourceIndices = [0, 1, 2];
      const targetIndices = [4, 5, 6];

      let hasChanges = false;
      const updatedData = [...addWebinarData];

      sourceIndices.forEach((sourceIndex, i) => {
        const targetIndex = targetIndices[i];

        if (updatedData[sourceIndex] && updatedData[targetIndex]) {
          const sourceField = updatedData[sourceIndex];
          const targetField = updatedData[targetIndex];

          const sourceLabel = sourceField.label || sourceField.title;
          const targetLabel = targetField.label || targetField.title;

          if (
            sourceLabel === targetLabel &&
            sourceField.value !== targetField.value
          ) {
            updatedData[targetIndex] = {
              ...targetField,
              value: sourceField.value,
            };
            hasChanges = true;
          }
        }
      });

      if (hasChanges) {
        dispatch(setAddWebinarData(updatedData));
      }
    };

    if (addWebinarData.length > 6) {
      syncValues();
    }
  }, [addWebinarData, dispatch]);

  const onValueChangeWithSync = (id, value) => {
    dispatch(setAddWebinarDataValue({ id, value }));

    const currentFieldIndex = addWebinarData.findIndex(
      (field) => field.id === id
    );
    const sourceIndices = [0, 1, 2];
    const targetIndices = [4, 5, 6];

    if (sourceIndices.includes(currentFieldIndex)) {
      const sourceIndexPosition = sourceIndices.indexOf(currentFieldIndex);
      const targetIndex = targetIndices[sourceIndexPosition];

      if (addWebinarData[targetIndex]) {
        const sourceField = addWebinarData[currentFieldIndex];
        const targetField = addWebinarData[targetIndex];

        const sourceLabel = sourceField.label || sourceField.title;
        const targetLabel = targetField.label || targetField.title;

        if (sourceLabel === targetLabel) {
          setTimeout(() => {
            dispatch(setAddWebinarDataValue({ id: targetField.id, value }));
          }, 0);
        }
      }
    }
  };

  useEffect(() => {
    getWebinars();
  }, []);

  const getWebinars = async () => {
    try {
      let webinarList = await getAllWebinars();
      setWebinars(webinarList?.data?.data);
      if (webinarList?.data?.data?.length > 0) {
        const now = new Date();

        const upcomingWebinars = webinarList?.data?.data.filter(
          (webinar) => new Date(webinar.startDate) > now
        );

        upcomingWebinars.sort(
          (a, b) => new Date(a.startDate) - new Date(b.startDate)
        );

        setUpcomingWebinar(upcomingWebinars[0]);
      }
    } catch (err) {
      console.log("Failed to get webinars!");
    }
  };

  const handleStartCall = () => {
    navigate("/webinar/start-live-call", {
      state: { webinar: upcomingWebinar },
    });
  };

  if (showPreview) {
    return (
      <PreviewWebinarDetails
        webinarDetails={webinarDetails}
        handleAdEdit={onEdit}
        handleAdSubmit={onSubmit}
        openSubmitDialog={openSubmitDialog}
        setOpenSubmitDialog={setOpenSubmitDialog}
      />
    );
  }

  return (
    <Box
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      <Box
        sx={{
          width: { xs: "100%" },
          my: 4,
        }}
      >
        {loading ? (
          <QuestionSkeleton />
        ) : (
          <>
            {!isMobile && currentAdType !== "learningSolution" && (
              <Tabs
                value={activeTab}
                onChange={handleTabChange}
                aria-label="ad creation tabs"
                sx={{
                  mb: 4,
                  ml: 2,
                  mr: 2,
                  width: { xs: "100%", lg: "70%" },
                  mx: "auto",
                  display: "flex",
                  justifyContent: "center",
                  "& .MuiTab-root": {
                    textTransform: "none",
                    fontSize: "1rem",
                    minWidth: 120,
                  },
                }}
              >
                <Tab label={t("webinar.set_up_webinar")} />
                <Tab label={t("webinar.basic_information")} />
                <Tab label={t("webinar.design_tab")} />
              </Tabs>
            )}

            {isMobile ? (
              <>
                {activeTab === 0 && (
                  <Box sx={{ width: "100%", mx: "auto" }}>
                    <MuiTypography variant="h2" sx={{ mb: 3 }}>
                      {t("webinar.create_webinar")}
                    </MuiTypography>
                    {webinars.length > 0 && (
                      <SubmitButton onClick={handleStartCall}>
                        {t("webinar.start_live_call")}
                      </SubmitButton>
                    )}
                    <MobileSetUpWebinarAdmin
                      webinarField={setupField}
                      onValueChange={onValueChange}
                      onDateValueChange={onDateValueChange}
                      onWebinarPreview={onWebinarPreview}
                      webinars={webinars}
                      handleStartCall={handleStartCall}
                      onSave={() => setActiveTab(1)}
                      onCancel={() => {
                        dispatch(setAddWebinarData(AD_QUESTIONS));
                        navigate("/" + ROUTES.dashboard);
                      }}
                      t={t}
                      isEdit={isEdit}
                      currency={ipLocation?.currency}
                      currentUserCurrency={user?.user?.country?.currency}
                    />
                  </Box>
                )}
                {activeTab === 1 && (
                  <Box sx={{ width: "100%", mx: "auto" }}>
                    <MobileAddWebinarAdmin
                      webinarField={[...webinarField, ...designField]}
                      page={page}
                      onValueChange={onValueChange}
                      onDateValueChange={onDateValueAdsChange}
                      onWebinarPreview={onWebinarPreview}
                      goToPreviousStep={goToPreviousStep}
                      goToNextStep={goToNextStep}
                      handlePageChange={handlePageChange}
                      t={t}
                      currency={ipLocation?.currency}
                      onUseMyProfileData={undefined}
                    />
                  </Box>
                )}
                {activeTab === 2 && (
                  <Box sx={{ width: "100%", mx: "auto" }}>
                    <MobileDesignTabWebinarAdmin
                      onPreview={onWebinarPreview}
                      onSave={() => {
                        const webinarDetails = mapWebinarDetailObj();
                        addWebinar(webinarDetails);
                      }}
                      onCancel={() => setActiveTab(0)}
                      values={designField}
                      onValueChange={onValueChange}
                      errors={{}}
                    />
                  </Box>
                )}
              </>
            ) : (
              <>
                <MuiTabPanel value={activeTab} index={0}>
                  <Box
                    sx={{
                      width: { xs: "100%", lg: "70%" },
                      mx: "auto",
                      display: "flex",
                      justifyContent: "center",
                    }}
                  >
                    <DesktopSetUpWebinarAdmin
                      webinarField={setupField}
                      onValueChange={onValueChange}
                      onDateValueChange={onDateValueChange}
                      onWebinarPreview={onWebinarPreview}
                      webinars={webinars}
                      handleStartCall={handleStartCall}
                      onSave={() => setActiveTab(1)}
                      onCancel={() => {
                        dispatch(setAddWebinarData(AD_QUESTIONS));
                        navigate("/" + ROUTES.dashboard);
                      }}
                      t={t}
                      isEdit={isEdit}
                      duration={duration}
                      participants={participants}
                      totalParticipantMinutes={totalParticipantMinutes}
                      setParticipants={setParticipants}
                      setDuration={setDuration}
                      currency={ipLocation?.currency}
                      currentUserCurrency={user?.user?.country?.currency}
                    />
                  </Box>
                </MuiTabPanel>

                <MuiTabPanel value={activeTab} index={1}>
                  <Box
                    sx={{
                      width: { xs: "100%", lg: "70%" },
                      mx: "auto",
                      display: "flex",
                      justifyContent: "center",
                    }}
                  >
                    <DesktopAddWebinarAdmin
                      setupField={setupField}
                      webinarField={webinarField}
                      onValueChange={onValueChange}
                      onDateValueChange={onDateValueChange}
                      onWebinarPreview={onWebinarPreview}
                      onSave={() => setActiveTab(2)}
                      onCancel={() => {
                        dispatch(setAddWebinarData(AD_QUESTIONS));
                        navigate("/" + ROUTES.dashboard);
                      }}
                      t={t}
                      isEdit={isEdit}
                      activeTab={activeTab}
                      currency={ipLocation?.currency}
                      currentUserCurrency={user?.user?.country?.currency}
                    />
                  </Box>
                </MuiTabPanel>

                <MuiTabPanel value={activeTab} index={2}>
                  <Box
                    sx={{
                      width: { xs: "100%", lg: "70%" },
                      mx: "auto",
                      display: "flex",
                      justifyContent: "center",
                    }}
                  >
                    <DesktopDesignTabAdmin
                      onPreview={onWebinarPreview}
                      onSave={() => {
                        const webinarDetails = mapWebinarDetailObj();
                        addWebinar(webinarDetails);
                      }}
                      onCancel={() => setActiveTab(0)}
                      values={designField}
                      onValueChange={onValueChange}
                      errors={{}}
                    />
                  </Box>
                </MuiTabPanel>
              </>
            )}
          </>
        )}
      </Box>
      {spinerloading && <SpinnerLoader />}
    </Box>
  );
}

export default AddWebinarAdmin;
