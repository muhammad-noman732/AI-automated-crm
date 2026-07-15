
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { useDeals, useCreateDeal, useContacts, useNotificationPreferences } from "@/hooks/useSupabaseQuery";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarIcon } from "lucide-react";
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import DealCard from "./DealCard";
import DealColumn from "./DealColumn";
import DealFormDialog from "./DealFormDialog";

const stages = [
  { key: "prospecting", label: "Prospecting" },
  { key: "qualification", label: "Qualification" },
  { key: "proposal", label: "Proposal" },
  { key: "negotiation", label: "Negotiation" },
  { key: "closed_won", label: "Closed Won" },
  { key: "closed_lost", label: "Closed Lost" },
];

const priorities = [
  { key: "low", label: "Low" },
  { key: "medium", label: "Medium" },
  { key: "high", label: "High" },
  { key: "urgent", label: "Urgent" },
];

const dealSchema = z.object({
  title: z.string().min(1, "Title is required"),
  amount: z.string().min(1, "Amount is required").refine(val => !isNaN(Number(val)) && Number(val) > 0, "Amount must be a positive number"),
  stage: z.string().min(1, "Stage is required"),
  probability: z.string().refine(val => val === "" || (!isNaN(Number(val)) && Number(val) >= 0 && Number(val) <= 100), "Probability must be 0-100"),
  close_date: z.date().optional(),
  notes: z.string().optional(),
  ai_score: z.number().optional(),
  priority: z.string().min(1, "Priority is required"),
  next_action: z.string().optional(),
  next_action_date: z.date().optional(),
  contact_id: z.string().min(1, "Contact is required"),
});

type DealFormType = z.infer<typeof dealSchema>;

export default function DealsKanban() {
  const { data: deals = [], isLoading } = useDeals();
  const { data: contacts = [] } = useContacts();
  const createDeal = useCreateDeal();
  const { data: notificationPrefs } = useNotificationPreferences();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const updateDealStage = useMutation({
    mutationFn: async ({ id, stage }: { id: string; stage: string }) => {
      const { error } = await supabase
        .from('deals')
        .update({ stage })
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['deals'] });
    },
  });

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [form, setForm] = useState<DealFormType>({
    title: "",
    amount: "",
    stage: "prospecting",
    probability: "",
    close_date: undefined,
    notes: "",
    ai_score: 0,
    priority: "medium",
    next_action: "",
    next_action_date: undefined,
    contact_id: ""
  });
  const [formErrors, setFormErrors] = useState<Partial<Record<keyof DealFormType, string>>>({});

  const validateForm = () => {
    const result = dealSchema.safeParse(form);
    if (!result.success) {
      const errors: Partial<Record<keyof DealFormType, string>> = {};
      result.error.errors.forEach(e => {
        if (e.path[0]) errors[e.path[0] as keyof DealFormType] = e.message;
      });
      setFormErrors(errors);
      return false;
    }
    setFormErrors({});
    return true;
  };

  const handleCreateDeal = async () => {
    if (!validateForm()) return;
    try {
      await createDeal.mutateAsync({
        ...form,
        amount: form.amount ? parseFloat(form.amount) : null,
        probability: form.probability ? parseInt(form.probability) : 0,
        close_date: form.close_date ? form.close_date.toISOString().split("T")[0] : null,
        next_action_date: form.next_action_date ? form.next_action_date.toISOString().split("T")[0] : null,
      });
      if (notificationPrefs?.lead_update) {
        toast({ title: "Success", description: "Deal created successfully!" });
      }
      setIsAddOpen(false);
      setForm({
        title: "",
        amount: "",
        stage: "prospecting",
        probability: "",
        close_date: undefined,
        notes: "",
        ai_score: 0,
        priority: "medium",
        next_action: "",
        next_action_date: undefined,
        contact_id: ""
      });
    } catch (error) {
      toast({ variant: "destructive", title: "Error", description: "Failed to create deal. Please try again." });
    }
  };

  const isFormValid = () => {
    return dealSchema.safeParse(form).success;
  };

  // Group deals by stage for easier DnD
  const dealsByStage: Record<string, any[]> = {};
  stages.forEach(s => { dealsByStage[s.key] = []; });
  deals.forEach(deal => {
    if (dealsByStage[deal.stage]) dealsByStage[deal.stage].push(deal);
  });

  const onDragEnd = (result: DropResult) => {
    const { source, destination, draggableId } = result;
    if (!destination) return;
    const sourceStage = source.droppableId;
    const destStage = destination.droppableId;
    if (sourceStage !== destStage) {
      updateDealStage.mutate({ id: draggableId, stage: destStage }, {
        onSuccess: () => {
          if (notificationPrefs?.lead_update) {
            toast({ title: "Deal Updated", description: "Deal stage updated successfully!" });
          }
        }
      });
    }
  };

  return (
    <div className="overflow-x-auto">
      <div className="flex justify-between items-center mb-4">
        <div className="text-xl font-bold">Deals Board</div>
        <DealFormDialog
          open={isAddOpen}
          setOpen={setIsAddOpen}
          form={form}
          setForm={setForm}
          formErrors={formErrors}
          contacts={contacts}
          stages={stages}
          priorities={priorities}
          isFormValid={isFormValid}
          handleCreateDeal={handleCreateDeal}
          isPending={createDeal.isPending}
        />
      </div>
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="flex gap-4 min-w-[900px]">
          {stages.map((stage) => (
            <Droppable droppableId={stage.key} key={stage.key}>
              {(provided, snapshot) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className={`flex-1 min-w-[250px] ${snapshot.isDraggingOver ? 'bg-accent/30' : ''}`}
                >
                  <DealColumn stageLabel={stage.label} isLoading={isLoading}>
                    {dealsByStage[stage.key].map((deal, idx) => (
                      <Draggable draggableId={deal.id} index={idx} key={deal.id}>
                        {(provided, snapshot) => (
                          <DealCard deal={deal} provided={provided} snapshot={snapshot} />
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </DealColumn>
                </div>
              )}
            </Droppable>
          ))}
        </div>
      </DragDropContext>
    </div>
  );
} 