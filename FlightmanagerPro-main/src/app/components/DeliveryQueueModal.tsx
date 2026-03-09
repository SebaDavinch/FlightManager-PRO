import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { ScrollArea } from './ui/scroll-area';
import {
  Package,
  Plane,
  Factory,
  FlaskConical,
  Truck,
  CheckCircle2,
  Clock,
  X,
  ChevronDown,
  Gift,
  Calendar,
  DollarSign,
  Sparkles,
  Timer,
  Info,
} from 'lucide-react';
import { useDelivery } from '../contexts/DeliveryContext';
import { useGame } from '../contexts/GameContext';
import { DeliveryOrder, DeliveryStatus, STARTER_BONUS_LIMIT } from '../data/gameData';
import { toast } from 'sonner';

const statusConfig: Record<DeliveryStatus, { label: string; icon: any; color: string; bgColor: string }> = {
  ordered: { label: 'Order Placed', icon: Package, color: 'text-blue-400', bgColor: 'bg-blue-500/15 border-blue-500/25' },
  manufacturing: { label: 'Manufacturing', icon: Factory, color: 'text-amber-400', bgColor: 'bg-amber-500/15 border-amber-500/25' },
  testing: { label: 'Flight Testing', icon: FlaskConical, color: 'text-purple-400', bgColor: 'bg-purple-500/15 border-purple-500/25' },
  'in-transit': { label: 'In Transit', icon: Truck, color: 'text-cyan-400', bgColor: 'bg-cyan-500/15 border-cyan-500/25' },
  delivered: { label: 'Delivered', icon: CheckCircle2, color: 'text-emerald-400', bgColor: 'bg-emerald-500/15 border-emerald-500/25' },
};

const deliveryTypeLabels: Record<string, { label: string; color: string }> = {
  new: { label: 'New', color: 'bg-blue-500/10 text-blue-400 border-blue-500/20' },
  used: { label: 'Used', color: 'bg-amber-500/10 text-amber-400 border-amber-500/20' },
  lease: { label: 'Lease', color: 'bg-purple-500/10 text-purple-400 border-purple-500/20' },
};

function formatDate(d: { day: number; month: number; year: number }) {
  return `${String(d.day).padStart(2, '0')}.${String(d.month).padStart(2, '0')}.${d.year}`;
}

interface DeliveryQueueModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DeliveryQueueModal({ open, onOpenChange }: DeliveryQueueModalProps) {
  const { deliveryQueue, starterBonusRemaining, isStarterBonusActive, cancelDeliveryOrder, getActiveDeliveries } = useDelivery();
  const { gameState, updateGameState } = useGame();
  const [showHistory, setShowHistory] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [cancelConfirmId, setCancelConfirmId] = useState<string | null>(null);

  const activeDeliveries = getActiveDeliveries();
  const deliveredOrders = deliveryQueue.filter(d => d.status === 'delivered');
  const shownOrders = showHistory ? deliveryQueue : activeDeliveries;

  const handleCancel = (order: DeliveryOrder) => {
    const { refundAmount } = cancelDeliveryOrder(order.id);
    if (refundAmount > 0) {
      updateGameState({ cash: gameState.cash + refundAmount });
      toast.success('Order cancelled', {
        description: `Refunded $${(refundAmount / 1e6).toFixed(2)}M (${Math.round((refundAmount / order.totalCost) * 100)}% of total cost)`,
      });
    } else {
      toast.info('Order cancelled', { description: 'No refund available for delivered orders.' });
    }
    setCancelConfirmId(null);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[85vh] bg-[#0a0e1a] border-[#1a1f2e] p-0 flex flex-col">
        <DialogHeader className="p-6 pb-2 border-b border-[#1a1f2e] bg-[#0f1420]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-cyan-500/15 to-blue-600/15 border border-cyan-500/25 rounded-xl flex items-center justify-center">
                <Package className="w-5 h-5 text-cyan-400" />
              </div>
              <div>
                <DialogTitle className="text-xl font-bold text-white flex items-center gap-2">
                  Delivery Queue
                  {activeDeliveries.length > 0 && (
                    <Badge className="bg-cyan-500/15 text-cyan-400 border-cyan-500/25 border text-[10px]">
                      {activeDeliveries.length} pending
                    </Badge>
                  )}
                </DialogTitle>
                <DialogDescription className="text-xs text-gray-500 mt-1">
                  Track your aircraft orders and delivery status
                </DialogDescription>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {deliveredOrders.length > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowHistory(!showHistory)}
                  className="border-[#1a1f2e] text-gray-400 hover:text-white text-xs gap-1 h-8"
                >
                  <Clock className="w-3 h-3" />
                  {showHistory ? 'Active Only' : `History (${deliveredOrders.length})`}
                </Button>
              )}
            </div>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-hidden flex flex-col bg-[#0a0e1a]">
          {/* Starter Bonus Banner */}
          {isStarterBonusActive && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="px-6 pt-4 pb-0"
            >
              <div className="bg-gradient-to-r from-emerald-500/10 via-green-500/10 to-teal-500/10 border border-emerald-500/25 rounded-xl p-3 flex items-center gap-3">
                <div className="w-10 h-10 bg-emerald-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Gift className="w-5 h-5 text-emerald-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-emerald-400">Starter Bonus Active!</span>
                    <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                  </div>
                  <p className="text-xs text-emerald-400/70 mt-0.5">
                    Your next <span className="font-bold">{starterBonusRemaining}</span> aircraft will be delivered instantly.
                    ({STARTER_BONUS_LIMIT - starterBonusRemaining}/{STARTER_BONUS_LIMIT} used)
                  </p>
                </div>
                <div className="flex-shrink-0">
                  <div className="flex gap-1">
                    {Array.from({ length: STARTER_BONUS_LIMIT }).map((_, i) => (
                      <div
                        key={i}
                        className={`w-2.5 h-2.5 rounded-full transition-colors ${
                          i < STARTER_BONUS_LIMIT - starterBonusRemaining
                            ? 'bg-emerald-400'
                            : 'bg-emerald-500/20 border border-emerald-500/30'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          <ScrollArea className="flex-1 p-6">
            <div className="space-y-3 pb-6">
              {shownOrders.length === 0 ? (
                <div className="text-center py-12 flex flex-col items-center justify-center border border-dashed border-[#1a1f2e] rounded-xl bg-[#0f1420]/30">
                  <div className="w-16 h-16 bg-[#1a1f2e] rounded-full flex items-center justify-center mb-4">
                    <Plane className="w-8 h-8 text-gray-600" />
                  </div>
                  <p className="text-sm font-medium text-gray-400">No pending deliveries</p>
                  <p className="text-xs text-gray-600 mt-1 max-w-[200px]">Purchase aircraft from the Market to populate your delivery queue</p>
                </div>
              ) : (
                <AnimatePresence mode="popLayout">
                  {shownOrders.map((order) => {
                    const config = statusConfig[order.status];
                    const StatusIcon = config.icon;
                    const isExpanded = expandedId === order.id;
                    const typeLabel = deliveryTypeLabels[order.deliveryType];

                    return (
                      <motion.div
                        key={order.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        layout
                      >
                        <div
                          className={`bg-[#0f1420] border rounded-xl overflow-hidden transition-all ${
                            order.status === 'delivered' ? 'border-[#1a1f2e]/50 opacity-70' : 'border-[#1a1f2e] hover:border-[#2a3040]'
                          }`}
                        >
                          {/* Main row */}
                          <div
                            className="p-3 flex items-center gap-3 cursor-pointer hover:bg-white/[0.02] transition-colors"
                            onClick={() => setExpandedId(isExpanded ? null : order.id)}
                          >
                            {/* Status icon */}
                            <div className={`w-9 h-9 rounded-lg border flex items-center justify-center flex-shrink-0 ${config.bgColor}`}>
                              {order.status === 'manufacturing' ? (
                                <motion.div animate={{ rotate: 360 }} transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}>
                                  <StatusIcon className={`w-4 h-4 ${config.color}`} />
                                </motion.div>
                              ) : (
                                <StatusIcon className={`w-4 h-4 ${config.color}`} />
                              )}
                            </div>

                            {/* Aircraft info */}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-bold text-white truncate">
                                  {order.manufacturer} {order.model}
                                </span>
                                <Badge className={`${typeLabel.color} border text-[9px] px-1.5 py-0`}>
                                  {typeLabel.label}
                                </Badge>
                                {order.isStarterBonus && (
                                  <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 border text-[9px] px-1.5 py-0">
                                    <Gift className="w-2.5 h-2.5 mr-0.5" />
                                    Instant
                                  </Badge>
                                )}
                              </div>
                              <div className="flex items-center gap-2 mt-0.5">
                                <span className={`text-xs ${config.color}`}>{config.label}</span>
                                {order.status !== 'delivered' && (
                                  <>
                                    <span className="text-gray-700">•</span>
                                    <span className="text-xs text-gray-500 flex items-center gap-1">
                                      <Timer className="w-3 h-3" />
                                      {order.daysRemaining}d remaining
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>

                            {/* Progress or delivered check */}
                            <div className="flex items-center gap-3 flex-shrink-0">
                              {order.status === 'delivered' ? (
                                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                              ) : (
                                <div className="w-20 text-right hidden sm:block">
                                  <span className="text-xs font-mono text-cyan-400">{Math.round(order.progress)}%</span>
                                  <div className="w-full h-1.5 bg-[#1a1f2e] rounded-full mt-1 overflow-hidden">
                                    <motion.div
                                      className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-blue-500"
                                      initial={{ width: 0 }}
                                      animate={{ width: `${order.progress}%` }}
                                      transition={{ duration: 0.5 }}
                                    />
                                  </div>
                                </div>
                              )}

                              <ChevronDown className={`w-4 h-4 text-gray-600 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                            </div>
                          </div>

                          {/* Expanded details */}
                          <AnimatePresence>
                            {isExpanded && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                className="overflow-hidden"
                              >
                                <div className="px-3 pb-3 pt-1 border-t border-[#1a1f2e]/50">
                                  {/* Progress stages */}
                                  {order.status !== 'delivered' && order.deliveryType === 'new' && (
                                    <div className="flex items-center gap-1 mb-3 mt-2">
                                      {(['ordered', 'manufacturing', 'testing', 'in-transit', 'delivered'] as DeliveryStatus[]).map((stage, i) => {
                                        const stageConf = statusConfig[stage];
                                        const StIcon = stageConf.icon;
                                        const isPast = ['ordered', 'manufacturing', 'testing', 'in-transit', 'delivered'].indexOf(order.status) > i;
                                        const isCurrent = order.status === stage;
                                        return (
                                          <div key={stage} className="flex items-center gap-1 flex-1">
                                            <div className={`w-6 h-6 rounded-md flex items-center justify-center text-[10px] ${
                                              isCurrent ? stageConf.bgColor + ' border' : isPast ? 'bg-emerald-500/15 border border-emerald-500/25' : 'bg-[#1a1f2e]/50 border border-[#1a1f2e]'
                                            }`}>
                                              {isPast ? (
                                                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                                              ) : (
                                                <StIcon className={`w-3 h-3 ${isCurrent ? stageConf.color : 'text-gray-700'}`} />
                                              )}
                                            </div>
                                            {i < 4 && (
                                              <div className={`flex-1 h-0.5 rounded-full ${isPast ? 'bg-emerald-500/30' : 'bg-[#1a1f2e]'}`} />
                                            )}
                                          </div>
                                        );
                                      })}
                                    </div>
                                  )}

                                  {/* Details grid */}
                                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3 mt-2">
                                    <div className="bg-[#0a0e1a] border border-[#1a1f2e] rounded-lg p-2 text-center">
                                      <div className="text-[10px] text-gray-500 mb-0.5">Order Date</div>
                                      <div className="text-xs font-medium text-white flex items-center justify-center gap-1">
                                        <Calendar className="w-3 h-3 text-gray-500" />
                                        {formatDate(order.orderDate)}
                                      </div>
                                    </div>
                                    <div className="bg-[#0a0e1a] border border-[#1a1f2e] rounded-lg p-2 text-center">
                                      <div className="text-[10px] text-gray-500 mb-0.5">Est. Delivery</div>
                                      <div className="text-xs font-medium text-cyan-400 flex items-center justify-center gap-1">
                                        <Plane className="w-3 h-3" />
                                        {formatDate(order.estimatedDelivery)}
                                      </div>
                                    </div>
                                    <div className="bg-[#0a0e1a] border border-[#1a1f2e] rounded-lg p-2 text-center">
                                      <div className="text-[10px] text-gray-500 mb-0.5">Total Cost</div>
                                      <div className="text-xs font-medium text-green-400 flex items-center justify-center gap-1">
                                        <DollarSign className="w-3 h-3" />
                                        ${(order.totalCost / 1e6).toFixed(1)}M
                                      </div>
                                    </div>
                                    <div className="bg-[#0a0e1a] border border-[#1a1f2e] rounded-lg p-2 text-center">
                                      <div className="text-[10px] text-gray-500 mb-0.5">Category</div>
                                      <div className="text-xs font-medium text-white capitalize">{order.category}</div>
                                    </div>
                                  </div>

                                  {/* Aircraft specs */}
                                  <div className="flex items-center gap-4 text-xs text-gray-500 mb-3 px-1">
                                    {order.seats > 0 && <span>Seats: {order.seats}</span>}
                                    <span>Range: {order.range.toLocaleString()} km</span>
                                    <span>Fuel: ${order.fuelConsumption}/km</span>
                                    {order.cargoCapability && <span>Cargo: {(order.cargoCapability.maxWeight / 1000).toFixed(0)}t</span>}
                                  </div>

                                  {/* Cancel button */}
                                  {order.status !== 'delivered' && (
                                    <div className="flex items-center justify-between bg-[#1a1f2e]/30 rounded-lg p-2 border border-[#1a1f2e]/50">
                                      <div className="flex items-center gap-1.5 text-[10px] text-gray-400">
                                        <Info className="w-3 h-3 text-gray-500" />
                                        Cancellation refund: <span className="text-white">{
                                          order.status === 'ordered' ? '100%' :
                                          order.status === 'manufacturing' ? '80%' :
                                          order.status === 'testing' ? '50%' : '25%'
                                        }</span>
                                      </div>

                                      {cancelConfirmId === order.id ? (
                                        <div className="flex items-center gap-2">
                                          <span className="text-xs text-red-400">Confirm cancel?</span>
                                          <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={(e) => { e.stopPropagation(); handleCancel(order); }}
                                            className="border-red-500/30 text-red-400 hover:bg-red-500/10 text-xs h-6 px-2"
                                          >
                                            Yes
                                          </Button>
                                          <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={(e) => { e.stopPropagation(); setCancelConfirmId(null); }}
                                            className="border-[#1a1f2e] text-gray-400 text-xs h-6 px-2"
                                          >
                                            No
                                          </Button>
                                        </div>
                                      ) : (
                                        <Button
                                          size="sm"
                                          variant="outline"
                                          onClick={(e) => { e.stopPropagation(); setCancelConfirmId(order.id); }}
                                          className="border-red-500/20 text-red-400/70 hover:text-red-400 hover:bg-red-500/10 text-xs h-7 gap-1"
                                        >
                                          <X className="w-3 h-3" />
                                          Cancel Order
                                        </Button>
                                      )}
                                    </div>
                                  )}

                                  {/* Delivered info */}
                                  {order.status === 'delivered' && order.actualDelivery && (
                                    <div className="flex items-center gap-2 text-xs bg-emerald-500/5 border border-emerald-500/10 rounded-lg p-2">
                                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                                      <span className="text-emerald-400">
                                        Delivered on {formatDate(order.actualDelivery)}
                                        {order.isStarterBonus && ' (Starter Bonus)'}
                                      </span>
                                    </div>
                                  )}
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              )}
            </div>
          </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  );
}