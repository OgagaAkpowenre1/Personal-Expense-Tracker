import type { ComponentType } from 'preact';
import { useLocation } from 'preact-iso';
import Button from './Button';
import {
  HomeIcon,
  ChartIcon,
  CalendarIcon,
  ExportIcon,
  SyncIcon,
  TrashIcon,
  SettingsIcon,
  type IconProps,
} from './icons';

export type ModalType = 'export' | 'sync' | null;

interface NavItemBase {
  title: string;
  icon: ComponentType<IconProps>;
}

type NavItem =
  | (NavItemBase & { kind: 'route'; path: string })
  | (NavItemBase & { kind: 'modal'; modal: Exclude<ModalType, null> });

const navItems: NavItem[] = [
  { title: 'Home', icon: HomeIcon, kind: 'route', path: '/' },
  { title: 'Calendar', icon: CalendarIcon, kind: 'route', path: '/calendar' },
  { title: 'Charts', icon: ChartIcon, kind: 'route', path: '/charts' },
  { title: 'Sync', icon: SyncIcon, kind: 'modal', modal: 'sync' },
  { title: 'Export', icon: ExportIcon, kind: 'modal', modal: 'export' },
  { title: 'Bin', icon: TrashIcon, kind: 'route', path: '/bin' },
  { title: 'Settings', icon: SettingsIcon, kind: 'route', path: '/settings' },
];

interface NavbarProps {
  onOpenModal: (modal: Exclude<ModalType, null>) => void;
}

function Navbar({ onOpenModal }: NavbarProps) {
  const { url, route } = useLocation();

  return (
    <nav class="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/95 backdrop-blur-md pb-[env(safe-area-inset-bottom,0px)] md:sticky md:top-0 md:border-t-0 md:border-b md:pb-0">
      <div class="mx-auto flex max-w-5xl items-center justify-between px-1.5 py-1 sm:px-4 md:px-6 md:py-3">
        {/* Brand header on desktop */}
        <span class="hidden text-xl font-bold tracking-tight text-accent md:block">
          Expense Tracker
        </span>

        {/* 7-column grid on mobile, standard flex row on desktop */}
        <div class="grid w-full grid-cols-7 items-center justify-items-center gap-1 md:flex md:w-auto md:gap-1.5">
          {navItems.map((item) => {
            const isActive = item.kind === 'route' && url === item.path;
            const Icon = item.icon;

            return (
              <Button
                key={item.title}
                aria-label={item.title}
                class={`flex w-full items-center justify-center rounded-xl border-transparent p-2 transition-all md:w-auto md:gap-2 md:px-3 md:py-1.5 ${
                  isActive
                    ? 'bg-accent text-accent-ink font-semibold shadow-sm shadow-accent/25'
                    : 'bg-transparent text-ink-muted hover:bg-surface-hover hover:text-ink'
                }`}
                onClick={() => {
                  if (item.kind === 'route') {
                    route(item.path);
                  } else {
                    onOpenModal(item.modal);
                  }
                }}
              >
                <Icon class="h-5 w-5 shrink-0" />
                <span class="hidden text-xs md:inline">{item.title}</span>
              </Button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
