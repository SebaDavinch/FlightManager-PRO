import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';

interface DeliveryQueueItem {
  id: string;
  registration: string;
  manufacturer: string;
  model: string;
  delivery_date: string;
  days_remaining: number;
}

interface AircraftDeliveryQueueModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  queue: DeliveryQueueItem[];
  currentDate?: string;
}

export function AircraftDeliveryQueueModal({
  open,
  onOpenChange,
  queue,
  currentDate,
}: AircraftDeliveryQueueModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl bg-[#0c1018] border-[#1a1f2e] text-white">
        <DialogHeader>
          <DialogTitle className="text-xl text-white">Aircraft Delivery Queue</DialogTitle>
          <p className="text-sm text-gray-400">
            {currentDate ? `World date: ${currentDate}` : 'Pending aircraft deliveries'}
          </p>
        </DialogHeader>

        {queue.length === 0 ? (
          <div className="rounded-xl border border-[#1a1f2e] bg-[#0a0d14] p-8 text-center text-sm text-gray-400">
            No aircraft currently on delivery.
          </div>
        ) : (
          <div className="max-h-[55vh] overflow-auto rounded-xl border border-[#1a1f2e]">
            <table className="w-full text-sm">
              <thead className="bg-[#0a0d14] text-gray-400">
                <tr>
                  <th className="px-4 py-3 text-left font-medium">Aircraft</th>
                  <th className="px-4 py-3 text-left font-medium">Registration</th>
                  <th className="px-4 py-3 text-left font-medium">Delivery Date</th>
                  <th className="px-4 py-3 text-left font-medium">ETA</th>
                </tr>
              </thead>
              <tbody>
                {queue.map((item) => (
                  <tr key={item.id} className="border-t border-[#1a1f2e]">
                    <td className="px-4 py-3 text-white">
                      {item.manufacturer} {item.model}
                    </td>
                    <td className="px-4 py-3 text-gray-300">{item.registration || 'N/A'}</td>
                    <td className="px-4 py-3 text-gray-300">{item.delivery_date}</td>
                    <td className="px-4 py-3">
                      <Badge className="bg-amber-500/10 text-amber-400 border border-amber-500/20">
                        {item.days_remaining === 0 ? 'Arriving now' : `${item.days_remaining} day(s)`}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
