import { useState } from 'react';
import { PanelLeftOpen, PanelRightOpen } from 'lucide-react';
import { MapView } from '@/components/MapView';
import { ControlPanel } from '@/components/ControlPanel';
import { AILogPanel } from '@/components/AILogPanel';
import { CourierSimulatorButton } from '@/components/CourierSimulatorButton';
import { CourierSimulator } from '@/components/CourierSimulator';
import { MobileDrawer } from '@/components/MobileDrawer';
import { useCouriers } from '@/hooks/useCouriers';
import { useOrders } from '@/hooks/useOrders';
import { useAILogs } from '@/hooks/useAILogs';

/**
 * Cycle 2: three-panel shell with stub content.
 * Cycle 4: center panel replaced by <MapView /> with live Firestore hooks.
 * Cycle 5: left panel replaced by <ControlPanel /> (OrderForm + CourierList).
 * Cycle 6: right panel replaced by <AILogPanel />.
 * Cycle 7: floating courier simulator button + dialog wired.
 */
export default function DashboardPage() {
  const { data: couriers, loading: couriersLoading } = useCouriers();
  const { data: orders } = useOrders();
  const { data: logs, loading: logsLoading } = useAILogs();
  const [simulatorOpen, setSimulatorOpen] = useState(false);

  return (
    <div className="flex-1 grid grid-cols-1 lg:grid-cols-[320px_1fr_340px] gap-4 p-4 overflow-hidden">
      {/* LEFT — Control Panel (desktop only) */}
      <div className="hidden lg:block min-h-0">
        <ControlPanel couriers={couriers} loading={couriersLoading} />
      </div>

      {/* CENTER — Live MapView */}
      <section aria-label="Map view" className="relative flex flex-col min-h-[300px] lg:min-h-[400px]">
        <MapView couriers={couriers} orders={orders} />

        {/* Mobile drawer triggers */}
        <MobileDrawer
          side="left"
          triggerIcon={<PanelLeftOpen className="w-5 h-5" />}
          triggerLabel="Orders"
          triggerClassName="top-4 left-4"
          title="Open orders panel"
        >
          <ControlPanel couriers={couriers} loading={couriersLoading} />
        </MobileDrawer>

        <MobileDrawer
          side="right"
          triggerIcon={<PanelRightOpen className="w-5 h-5" />}
          triggerLabel="AI Log"
          triggerClassName="top-4 right-4"
          title="Open AI log panel"
        >
          <AILogPanel logs={logs} loading={logsLoading} />
        </MobileDrawer>

        <CourierSimulatorButton onOpen={() => setSimulatorOpen(true)} />
      </section>

      {/* RIGHT — AI Decision Log (desktop only) */}
      <div className="hidden lg:block min-h-0">
        <AILogPanel logs={logs} loading={logsLoading} />
      </div>

      {/* Courier Simulator Dialog */}
      <CourierSimulator
        open={simulatorOpen}
        onOpenChange={setSimulatorOpen}
        couriers={couriers}
      />
    </div>
  );
}
