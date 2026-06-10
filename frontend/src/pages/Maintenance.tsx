import { Link } from 'react-router-dom'
import { Check, Trash2 } from 'lucide-react'
import { useDashboardSummary, useCompleteMaintenanceTask, useDeleteMaintenanceTask } from '@/api/hooks'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export function Maintenance() {
  const completeTask = useCompleteMaintenanceTask()
  const deleteTask = useDeleteMaintenanceTask()

  const { data, isLoading } = useDashboardSummary()

  if (isLoading || !data) return <p>Loading...</p>

  const overdue = data.tasks?.filter((t: any) => t.overdue) ?? []
  const upcoming = data.tasks?.filter((t: any) => !t.overdue && t.next_due_at) ?? []

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Maintenance</h1>

      {overdue.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="text-red-500">Overdue ({overdue.length})</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {overdue.map((task: any) => (
              <TaskRow key={task.id} task={task} onComplete={() => completeTask.mutate(task.id)} onDelete={() => deleteTask.mutate(task.id)} />
            ))}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader><CardTitle>Upcoming ({upcoming.length})</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          {upcoming.length === 0 && overdue.length === 0 && (
            <p className="text-sm text-muted-foreground">No maintenance tasks across any appliance.</p>
          )}
          {upcoming.map((task: any) => (
            <TaskRow key={task.id} task={task} onComplete={() => completeTask.mutate(task.id)} onDelete={() => deleteTask.mutate(task.id)} />
          ))}
        </CardContent>
      </Card>
    </div>
  )
}

function TaskRow({ task, onComplete, onDelete }: { task: any; onComplete: () => void; onDelete: () => void }) {
  return (
    <div className="flex items-center justify-between rounded-md border p-3">
      <div>
        <p className="text-sm font-medium">{task.description}</p>
        <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
          <Link to={`/appliances/${task.appliance_id}`} className="hover:underline">
            {task.appliance_brand} {task.appliance_model}
          </Link>
          <span>·</span>
          <span>{task.property_name} / {task.slot_name}</span>
          {task.next_due_at && (
            <>
              <span>·</span>
              <span className={task.overdue ? 'text-red-500 font-semibold' : ''}>
                Due: {new Date(task.next_due_at).toLocaleDateString()}
              </span>
            </>
          )}
        </div>
      </div>
      <div className="flex gap-1">
        <Button variant="ghost" size="sm" onClick={onComplete}><Check className="h-4 w-4 text-green-500" /></Button>
        <Button variant="ghost" size="sm" onClick={onDelete}><Trash2 className="h-4 w-4" /></Button>
      </div>
    </div>
  )
}
