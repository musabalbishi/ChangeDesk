import CrDetail from "@/components/CrDetail";
export default async function Detail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <CrDetail id={id} />;
}
