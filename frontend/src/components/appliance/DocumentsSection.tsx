import { Plus, Trash2, FileText } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import type { ApplianceDocument } from '@/types'

interface Props {
  documents: ApplianceDocument[] | undefined
  onAdd: () => void
  onDelete: (id: number) => void
}

export function DocumentsSection({ documents, onAdd, onDelete }: Props) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle>Documents</CardTitle>
        <Button size="sm" onClick={onAdd}><Plus className="h-4 w-4" /> Add Document</Button>
      </CardHeader>
      <CardContent className="space-y-2">
        {documents?.length === 0 && <p className="text-sm text-muted-foreground">No documents.</p>}
        {documents?.map(doc => {
          const isImage = /\.(jpg|jpeg|png|gif|webp)$/i.test(doc.file_path)
          return (
            <div key={doc.id} className="flex items-center justify-between rounded-md border p-3">
              <div className="flex items-center gap-3 min-w-0">
                {isImage ? (
                  <img
                    src={`/files/documents/${doc.file_path}`}
                    alt=""
                    className="h-10 w-10 shrink-0 rounded object-cover border"
                  />
                ) : (
                  <FileText className="h-5 w-5 shrink-0 text-muted-foreground" />
                )}
                <div className="min-w-0">
                  <a
                    href={`/files/documents/${doc.file_path}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-medium hover:underline truncate block"
                  >
                    {doc.title ?? doc.file_path}
                  </a>
                  {doc.doc_type && <p className="text-xs text-muted-foreground capitalize">{doc.doc_type.replace('_', ' ')}</p>}
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={() => onDelete(doc.id)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}
