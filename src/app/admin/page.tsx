import { requestUser } from "@/lib/cms/request-user";
import { notFound } from "next/navigation";
import { Login } from "@/components/cms/Login";
import { VisualEditor } from "@/components/cms/VisualEditor";
import { visualSnapshot } from "@/lib/cms/visual-service";
import { HttpError } from "@/lib/cms/auth";
import "./login.css";
import "./workflow.css";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "GGT · G-Bevs website editor",
  robots: { index: false, follow: false },
};
export default async function Admin({
  searchParams,
}: {
  searchParams: Promise<{
    path?: string;
    review?: string;
    revision?: string;
    area?: string;
  }>;
}) {
  const { path, review, revision, area } = await searchParams;
  const reviewer = !!revision || (!!review && area !== "editor");
  const user = await requestUser(reviewer ? "review" : "editor");
  if (!user) return <Login review={reviewer} />;
  try {
    const initial = await visualSnapshot(user, review, revision);
    return <VisualEditor initial={initial} initialPath={path} />;
  } catch (e) {
    if (e instanceof HttpError) notFound();
    throw e;
  }
}
