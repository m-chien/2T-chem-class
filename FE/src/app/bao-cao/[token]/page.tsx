import { ParentReportClient } from "@/components/lms/ParentReportClient";

export default async function ParentReportPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  return <ParentReportClient token={token} />;
}
