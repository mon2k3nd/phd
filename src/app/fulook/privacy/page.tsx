import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { findAppSubdomainByHost } from "@/lib/app-domains";

export default async function FulookPrivacyShortRedirect() {
  const headerList = await headers();
  const matched = findAppSubdomainByHost(headerList.get("host"));
  if (matched?.id === "fulook") {
    redirect("/privacy-policy");
  }
  redirect("/fulook/privacy-policy");
}
