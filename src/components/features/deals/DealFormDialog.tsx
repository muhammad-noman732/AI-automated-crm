import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { CalendarIcon } from "lucide-react";
import React from "react";

interface DealFormDialogProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  form: any;
  setForm: (form: any) => void;
  formErrors: any;
  contacts: any[];
  stages: { key: string; label: string }[];
  priorities: { key: string; label: string }[];
  isFormValid: () => boolean;
  handleCreateDeal: () => void;
  isPending: boolean;
}

const DealFormDialog: React.FC<DealFormDialogProps> = ({
  open,
  setOpen,
  form,
  setForm,
  formErrors,
  contacts,
  stages,
  priorities,
  isFormValid,
  handleCreateDeal,
  isPending
}) => (
  <Dialog open={open} onOpenChange={setOpen}>
    <DialogTrigger asChild>
      <Button className="mt-2">+ Add Deal</Button>
    </DialogTrigger>
    <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
      <DialogHeader>
        <DialogTitle>Add New Deal</DialogTitle>
      </DialogHeader>
      <form className="space-y-6">
        {/* Deal Info Section */}
        <div>
          <h3 className="text-md font-semibold mb-2">Deal Info</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs mb-1">Title</label>
              <Input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
              {formErrors.title && <div className="text-red-500 text-xs mt-1">{formErrors.title}</div>}
            </div>
            <div>
              <label className="block text-xs mb-1">Amount</label>
              <Input type="number" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} />
              {formErrors.amount && <div className="text-red-500 text-xs mt-1">{formErrors.amount}</div>}
            </div>
            <div>
              <label className="block text-xs mb-1">Stage</label>
              <Select value={form.stage} onValueChange={val => setForm({ ...form, stage: val })}>
                <SelectTrigger><SelectValue placeholder="Stage" /></SelectTrigger>
                <SelectContent>
                  {stages.map(s => <SelectItem key={s.key} value={s.key}>{s.label}</SelectItem>)}
                </SelectContent>
              </Select>
              {formErrors.stage && <div className="text-red-500 text-xs mt-1">{formErrors.stage}</div>}
            </div>
            <div>
              <label className="block text-xs mb-1">Priority</label>
              <Select value={form.priority} onValueChange={val => setForm({ ...form, priority: val })}>
                <SelectTrigger><SelectValue placeholder="Priority" /></SelectTrigger>
                <SelectContent>
                  {priorities.map(p => <SelectItem key={p.key} value={p.key}>{p.label}</SelectItem>)}
                </SelectContent>
              </Select>
              {formErrors.priority && <div className="text-red-500 text-xs mt-1">{formErrors.priority}</div>}
            </div>
            <div>
              <label className="block text-xs mb-1">Probability (0-100%)</label>
              <Input type="number" min={0} max={100} value={form.probability} onChange={e => setForm({ ...form, probability: e.target.value })} />
              {formErrors.probability && <div className="text-red-500 text-xs mt-1">{formErrors.probability}</div>}
            </div>
          </div>
        </div>
        {/* Dates Section */}
        <div>
          <h3 className="text-md font-semibold mb-2">Dates</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs mb-1">Close Date</label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start text-left font-normal">
                    {form.close_date ? form.close_date.toLocaleDateString() : <span className="text-muted-foreground">Pick a date</span>}
                    <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={form.close_date}
                    onSelect={date => setForm({ ...form, close_date: date ?? undefined })}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div>
              <label className="block text-xs mb-1">Next Action Date</label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start text-left font-normal">
                    {form.next_action_date ? form.next_action_date.toLocaleDateString() : <span className="text-muted-foreground">Pick a date</span>}
                    <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={form.next_action_date}
                    onSelect={date => setForm({ ...form, next_action_date: date ?? undefined })}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>
        </div>
        {/* Contact Section */}
        <div>
          <h3 className="text-md font-semibold mb-2">Contact</h3>
          <div>
            <label className="block text-xs mb-1">Contact</label>
            <Select value={form.contact_id} onValueChange={val => setForm({ ...form, contact_id: val })}>
              <SelectTrigger><SelectValue placeholder="Contact" /></SelectTrigger>
              <SelectContent>
                {contacts.map((c: any) => (
                  <SelectItem key={c.id} value={c.id}>{c.first_name} {c.last_name} ({c.company})</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {formErrors.contact_id && <div className="text-red-500 text-xs mt-1">{formErrors.contact_id}</div>}
          </div>
        </div>
        {/* Notes & Next Action Section */}
        <div>
          <h3 className="text-md font-semibold mb-2">Notes & Next Action</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs mb-1">Next Action</label>
              <Input value={form.next_action} onChange={e => setForm({ ...form, next_action: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs mb-1">Notes</label>
              <Input value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
            </div>
          </div>
        </div>
        <Button onClick={handleCreateDeal} disabled={!isFormValid() || isPending} className="w-full mt-2">
          {isPending ? "Creating..." : "Create Deal"}
        </Button>
      </form>
    </DialogContent>
  </Dialog>
);

export default DealFormDialog; 