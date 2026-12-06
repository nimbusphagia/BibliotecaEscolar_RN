import type {
  DashboardSummary,
  LoanPreview,
} from "@/features/dashboard/internal/types";
import { LABEL_STATE_ICON } from "@/features/inventory/ui/labels/labelState";
import { LOAN_STATE_ICON } from "@/features/loans/ui/loans/stateIcon";
import { Icon, Surface, Text } from "@/features/shared/components";
import { formatDateES } from "@/features/shared/format/dates";
import { Clock, Tags, type LucideIcon } from "lucide-react-native";
import MetricCard from "./MetricCard";

const UP_TO_DATE = "Al día";

type StatRowProps = {
  label: string;
  value: string | number;
  icon?: LucideIcon;
};

function StatRow({ label, value, icon }: StatRowProps) {
  return (
    <Surface
      row
      className="flex-row items-center justify-between gap-2 px-4 py-2.5"
    >
      {icon && <Icon icon={icon} size="sm" />}
      <Text variant="itemSm" numberOfLines={1} className="flex-1 text-[12px]">
        {label}
      </Text>
      <Text variant="captionXs">{value}</Text>
    </Surface>
  );
}

function LoanPreviews({ loans }: { loans: LoanPreview[] }) {
  if (loans.length === 0) return <Text variant="caption">{UP_TO_DATE}</Text>;
  return loans.map((l) => (
    <StatRow
      key={l.id}
      label={l.visitorName}
      value={formatDateES(l.expiresBy)}
    />
  ));
}

type Props = { summary: DashboardSummary; className?: string };

export function OverdueMetrics({ summary: s, className }: Props) {
  return (
    <MetricCard
      title="Vencidos"
      icon={LOAN_STATE_ICON.overdue}
      value={s.overdue}
      href="/loans?state=overdue"
      className={className}
    >
      <LoanPreviews loans={s.oldestOverdue} />
    </MetricCard>
  );
}

export function DueSoonMetrics({ summary: s, className }: Props) {
  return (
    <MetricCard
      title="Vencen pronto"
      icon={Clock}
      value={s.dueSoon}
      href="/loans?state=open"
      className={className}
    >
      <LoanPreviews loans={s.nextDue} />
    </MetricCard>
  );
}

export function DueMetrics(props: Props) {
  return (
    <>
      <OverdueMetrics {...props} />
      <DueSoonMetrics {...props} />
    </>
  );
}

export function LabelMetrics({ summary: s, className }: Props) {
  return (
    <MetricCard
      title="Tejuelos"
      icon={Tags}
      href="/catalog/label"
      className={className}
    >
      <StatRow
        label="Necesitan actualizarse"
        value={s.outdated}
        icon={LABEL_STATE_ICON.outdated}
      />
      <StatRow
        label="Sin etiquetar"
        value={s.unlabeled}
        icon={LABEL_STATE_ICON.pending}
      />
      <StatRow
        label="Ejemplares etiquetados"
        value={s.labeled}
        icon={LABEL_STATE_ICON.labeled}
      />
    </MetricCard>
  );
}
