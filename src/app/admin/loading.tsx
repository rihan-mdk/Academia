import { Swirling } from "@/components/ui/swirling";

export default function AdminRouteLoading() {
  return (
    <div className="flex min-h-[60vh] w-full items-center justify-center">
      <Swirling className="size-12 text-[#4B1D6E]" />
    </div>
  );
}
