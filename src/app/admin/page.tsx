import type { Metadata } from "next";
import { AdminStudio } from "@/components/admin/AdminStudio";

export const metadata: Metadata = {
  title: "Quản trị Website — PHD Developer",
  description:
    "Không gian quản trị trực quan cho trang chủ PHD Developer: dự án & thiết bị, Hero chân dung, quy trình 7 bước, kiến trúc kỹ thuật và hộp thư khách hàng.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminPage() {
  return <AdminStudio />;
}
