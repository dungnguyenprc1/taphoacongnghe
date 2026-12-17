import OrderAdmin from "@/components/admin/OrderAdmin";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <OrderAdmin id={id} />;
}
