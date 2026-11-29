import style from "./ViewVideosPage.module.scss";
import { useEffect, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
// ReactPlayer
import ReactPlayer from "react-player";
// API
import useGetVideoLinksApi from "../../API/useGetVideoLinksApi";
import { useGetAllCardsApi } from "../../API/useGetAllCardsApi";
// Cookies
import { useCookies } from "react-cookie";
// i18n
import { useTranslation } from "react-i18next";
// Material-UI
import { Box, Grid, CircularProgress, Alert, Card, CardContent, Typography } from "@mui/material";
import VideocamIcon from "@mui/icons-material/Videocam";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
// Images
import thum1 from "../../Assets/Images/thumbnail-3.png";
import thum2 from "../../Assets/Images/thumbnail-2.png";
import thum3 from "../../Assets/Images/thumbnail-1.png";

const addVideo = (videos, seen, url, title, subtitle) => {
  if (!url || seen.has(url)) return;
  seen.add(url);
  videos.push({
    url,
    title: title?.trim() || "",
    subtitle: subtitle?.trim() || "",
  });
};

export default function ViewVideosPage() {
    //
    useEffect(() => {
      // Scroll to the top of the page
      window.scrollTo(0, 0);
      // GetCardsPendingApproveCards();
    }, []);
    //
  const thumbnails = [thum1, thum2, thum3];
  const { cardId } = useParams();
  const [cookies] = useCookies(["tokenApp"]);
  const navigate = useNavigate();
  const { i18n } = useTranslation();
  const languageText = i18n.language;

  useEffect(() => {
    if (!cookies.tokenApp) {
      navigate(`${process.env.PUBLIC_URL}/login`, { replace: true });
    }
  }, [cookies.tokenApp, navigate]);

  const { data: videoLinksData, fetchStatus: linksFetchStatus, isSuccess: linksSuccess, error: linksError, isLoading: linksLoading } = useGetVideoLinksApi(cardId);
  const { data: cardsData, fetchStatus: cardsFetchStatus, isSuccess: cardsSuccess, error: cardsError, isLoading: cardsLoading } = useGetAllCardsApi();

  const videos = useMemo(() => {
    const merged = [];
    const seen = new Set();

    if (videoLinksData?.success && Array.isArray(videoLinksData?.data?.videos)) {
      videoLinksData.data.videos.forEach((video) => {
        addVideo(merged, seen, video?.video_url, video?.video_type);
      });
    }

    const card = Array.isArray(cardsData) ? cardsData.find((item) => String(item?.cardNumber) === String(cardId)) : null;

    if (Array.isArray(card?.videos)) {
      card.videos.forEach((video) => {
        const title = languageText === "en" ? video?.documentTypeNameEn : video?.documentTypeNameAr;
        const subtitle = languageText === "en" ? video?.damageEn : video?.damageAr;
        addVideo(merged, seen, video?.url, title, subtitle);
      });
    }

    return merged;
  }, [videoLinksData, cardsData, cardId, languageText]);

  const isLoadingVideos = linksLoading || linksFetchStatus === "fetching" || cardsLoading || cardsFetchStatus === "fetching";

  if (isLoadingVideos && videos.length === 0) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    );
  }

  if (videos.length === 0 && linksError && cardsError) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">Error loading videos: {linksError.message || cardsError.message || "Unknown error"}</Alert>
      </Box>
    );
  }

  if (videos.length === 0 && !linksSuccess && !cardsSuccess) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="warning">Unable to load video data</Alert>
      </Box>
    );
  }

  return (
    <div className={style.container}>
      <Box>
        {videos.length === 0 ? (
          <Alert severity="info" sx={{ mt: 2 }}>
            No videos available for this report
          </Alert>
        ) : (
          <>
            <Box display="flex" width={"100%"} justifyContent="center" alignItems="center" mb={3}>
              <VideocamIcon sx={{ fontSize: 66, color: "#757575" }} />
            </Box>
            <Grid container spacing={3} justifyContent="center" alignItems="center">
              {videos.map((video, index) => (
                <Grid item xs={12} md={10} lg={8} key={video.url}>
                  {video.title || video.subtitle ? (
                    <Box dir={languageText === "en" ? "ltr" : "rtl"} sx={{ mb: 1, textAlign: languageText === "en" ? "left" : "right" }}>
                      {video.title ? <Typography sx={{ fontWeight: 600 }}>{video.title}</Typography> : null}
                      {video.subtitle ? (
                        <Typography sx={{ fontSize: "14px", color: "text.secondary" }}>{video.subtitle}</Typography>
                      ) : null}
                    </Box>
                  ) : null}
                  <Card elevation={2}>
                    <CardContent sx={{ padding: "0px !important" }}>
                      <Box
                        sx={{
                          position: "relative",
                          paddingTop: "56.25%", // 16/9
                          borderRadius: 1,
                          overflow: "hidden",
                          bgcolor: "black",
                        }}
                      >
                        <Box
                          sx={{
                            position: "absolute",
                            top: 0,
                            left: 0,
                            right: 0,
                            bottom: 0,
                          }}
                        >
                          <ReactPlayer
                            light={
                              <img
                                src={thumbnails[index] || thumbnails[0]}
                                alt="Thumbnail"
                                style={{
                                  width: "100%",
                                  height: "100%",
                                  objectFit: "cover",
                                }}
                              />
                            }
                            src={video.url}
                            controls={true}
                            style={{ width: "100%", height: "auto", aspectRatio: "16/9" }}
                            playIcon={
                              <PlayArrowIcon
                                sx={{
                                  fontSize: 80,
                                  color: "#fff",
                                  backgroundColor: "#174545",
                                  borderRadius: "50%",
                                  border: "4px solid #fff",
                                  transition: "transform 0.2s",
                                  position: "absolute",
                                  "&:hover": {
                                    transform: "scale(1.1)",
                                  },
                                }}
                              />
                            }
                            playing={false}
                          />
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </>
        )}
      </Box>
    </div>
  );
}
