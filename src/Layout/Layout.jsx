// React router
import { Outlet } from "react-router-dom";
import TikTokPixel from "../Components/TikTokPixel";
import SnapPixel from "../Components/SnapPixel";

export default function Layout() {
  return (
    <>
      <TikTokPixel />
      <SnapPixel />
      <Outlet />
    </>
  );
}
