import DealsKanban from "@/components/features/deals/DealsKanban";

export default function DealsPage() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Deal Pipeline</h1>
          <p className="text-muted-foreground">Track and manage your sales opportunities</p>
        </div>
      </div>
      <DealsKanban />
    </div>
  );
}