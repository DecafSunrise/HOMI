import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Check, Trash2 } from 'lucide-react'
import { api } from '@/api/client'
import { useCompleteMaintenanceTask, useDeleteMaintenanceTask } from '@/api/hooks'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

export function Maintenance() {
  const completeTask = useCompleteMaintenanceTask()
  const deleteTask = useDeleteMaintenanceTask()

  const { data: allTasks, isLoading } = useQuery({
    queryKey: ['all-maintenance'],
    queryFn: async () => {
      const props = await api.getProperties()
      const all: any[] = []
      for (const p of props) {
        const slots = await api.getSlots(p.id)
        for (const s of slots) {
          if (!s.current_appliance) continue
          const tasks = await api.getMaintenance(s.current_appliance.id)
          all.push(...tasks.map(t => ({ ...t, propertyName: p.name, slotName: s.name, appliance: s.current_appliance })))
        }
      }
      return all
    },
  })

  if (isLoading) return <p>Loading...</p>

  const overdue = allTasks?.filter(t => t.overdue) ?? []
  const upcoming = allTasks?.filter(t => !t.overdue && t.next_due_at) ?? []

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Maintenance</h1>

      {overdue.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="text-red-500">Overdue ({overdue.length})</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {overdue.map(task => (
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
          {upcoming.map(task => (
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
            {task.appliance?.brand} {task.appliance?.model}
          </Link>
          <span>·</span>
          <span>{task.propertyName} / {task.slotName}</span>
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
