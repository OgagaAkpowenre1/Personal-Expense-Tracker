import { LocationProvider, Route, Router } from 'preact-iso';
import { useState } from 'preact/hooks';
import Navbar, { type ModalType } from '../components/ui/Navbar';
import DeletedScreen from '../features/bin/deletedScreen';
import SettingsScreen from '../features/settings/SettingsScreen';
import Home from '../features/home/Home';
import { SyncModal } from '../features/sync/SyncModal';
import { ExportImportModal } from '../features/backup/ExportImportModal';

const HomeScreen = () => <div>Home: Profit/Loss Card + Recent Transactions</div>;
const ChartsScreen = () => <div>Charts (Coming soon)</div>;
const CalendarScreen = () => <div>Month Calendar</div>;
const DayTransactionsScreen = ({ date }: { date?: string }) => (
  <div>Transactions for {date}</div>
);

function AppShell() {
  const [activeModal, setActiveModal] = useState<ModalType>(null);

  return (
    <LocationProvider>
      <div class="flex min-h-screen flex-col bg-bg text-ink">
        <Navbar onOpenModal={(modal) => setActiveModal(modal)} />

        <main class="mx-auto w-full max-w-5xl flex-1 p-4 pb-20 sm:p-6 md:pb-6">
          {/* Mobile only header */}
          <h1 class="mb-4 text-2xl font-bold text-accent md:hidden">
            Expense Tracker
          </h1>

          <Router>
            <Route path="/" component={Home} />
            <Route path="/charts" component={ChartsScreen} />
            <Route path="/calendar" component={CalendarScreen} />
            <Route path="/calendar/:date" component={DayTransactionsScreen} />
            <Route path="/bin" component={DeletedScreen} />
            <Route path="/settings" component={SettingsScreen} />
            <Route default component={HomeScreen} />
          </Router>
        </main>

        {/* Modals render on top of active route */}
        {activeModal === 'export' && (
          <ExportImportModal onClose={() => setActiveModal(null)} />
        )}

        {activeModal === 'sync' && (
          <SyncModal onClose={() => setActiveModal(null)} />
        )}
      </div>
    </LocationProvider>
  );
}

export default AppShell;
