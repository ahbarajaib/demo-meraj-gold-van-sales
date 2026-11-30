import { AdminShell } from '../../components/Shell';
import { Badge, Card, Table } from '../../components/ui';
import { AUDIT, VANS } from '../../data';

export function Users() {
  const people: [string, string, string][] = [['Fatima Al Mansoori', 'Admin', '—'], ...VANS.map((v): [string, string, string] => [v.rep, 'Salesperson', v.name])];
  return (
    <AdminShell title="Users" subtitle="Admins and salespeople">
      <Card><Table head={['Name', 'Role', 'Assigned van', 'Status']} rows={people.map((p) => ({ cells: [...p, <Badge kind="ok">Active</Badge>] }))} /></Card>
    </AdminShell>
  );
}

export function AuditLog() {
  return (
    <AdminShell title="Audit Logs" subtitle="Who changed what, and when">
      <Card><Table head={['User', 'Action', 'Entity', 'Details', 'Date / time']} rows={AUDIT.map((a) => ({ cells: a }))} /></Card>
    </AdminShell>
  );
}
