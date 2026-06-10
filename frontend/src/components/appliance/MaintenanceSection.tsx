import { Plus, Check, Trash2 } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import type { MaintenanceTask } from '@/types'

interface Props {
  tasks: MaintenanceTask[] | undefined
  onAdd: () => void
  onComplete: (id: number) => void
  onDelete: (id: number) => void
}

export function MaintenanceSection({ tasks, onAdd, onComplete, onDelete }: Props) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle>Maintenance Tasks</CardTitle>
        <Button size="sm" onClick={onAdd}><Plus className="h-4 w-4" /> Add Task</Button>
      </CardHeader>
      <CardContent className="space-y-2">
        {tasks?.length === 0 && <p className="text-sm text-muted-foreground">No maintenance tasks.</p>}
        {tasks?.map(task => (
          <div key={task.id} className={`flex items-center justify-between rounded-md border p-3 ${task.overdue ? 'border-red-500' : ''}`}>
            <div>
              <p className="text-sm font-medium">{task.description}</p>
              <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                {task.interval_days && <span>Every {task.interval_days} days</span>}
                {task.last_completed_at && <span>Last: {new Date(task.last_completed_at).toLocaleDateString()}</span>}
                {task.next_due_at && (
                  <span className={task.overdue ? 'text-red-500 font-semibold' : ''}>
                    Due: {new Date(task.next_due_at).toLocaleDateString()}
                  </span>
                )}
              </div>
            </div>
            <div className="flex gap-1">
              <Button variant="ghost" size="sm" onClick={() => onComplete(task.id)} title="Mark complete">
                <Check className="h-4 w-4 text-green-500" />
              </Button>
              <Button variant="ghost" size="sm" onClick={() => onDelete(task.id)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
