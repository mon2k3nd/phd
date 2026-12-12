import type { Metadata } from "next";
import { FulookShowcasePage } from "@/components/fulook/FulookShowcasePage";
import { FULOOK_META } from "@/data/fulook-data";

export const metadata: Metadata = {
  title: "Fulook — Camera GPS & Quét Tài Liệu",
  description:
    "Fulook giúp chụp ảnh, quay video đóng dấu thời gian và địa chỉ GPS tự động, quét tài liệu PDF và hoạt động mượt kể cả khi mất mạng.",
  openGraph: {
    title: FULOOK_META.displayTitle,
    description:
      "Ứng dụng chụp ảnh & quay video gắn dấu thời gian, địa điểm và quét tài liệu PDF.",
    images: [
      {
        url: FULOOK_META.iconPath,
        width: 512,
        height: 512,
        alt: "Fulook App Icon",
      },
    ],
  },
};

export default function FulookPage() {
  return <FulookShowcasePage />;
}
