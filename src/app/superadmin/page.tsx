import { redirect } from "next/navigation";
import { requestUser } from "@/lib/cms/request-user";
import { Login } from "@/components/cms/Login";
import { ReviewRoom } from "@/components/cms/ReviewRoom";
import { overview } from "@/lib/cms/visual-service";
import "../admin/login.css";
import "./review.css";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "GTI · Content approvals",
  robots: { index: false, follow: false },
};
export default async function ReviewPage() {
  const user = await requestUser();
  if (!user) return <Login review />;
  if (user.role !== "administrator") redirect("/admin");
  return (
    <ReviewRoom initial={(await overview(user)).requests} name={user.name} />
  );
}
