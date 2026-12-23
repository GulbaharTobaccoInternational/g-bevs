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
export default async function ReviewPage({
  searchParams,
}: {
  searchParams: Promise<{ request?: string }>;
}) {
  const user = await requestUser("review");
  if (user?.role !== "administrator") return <Login review />;
  const requested = (await searchParams).request;
  return (
    <ReviewRoom
      initial={(await overview(user)).requests}
      requested={requested}
    />
  );
}
