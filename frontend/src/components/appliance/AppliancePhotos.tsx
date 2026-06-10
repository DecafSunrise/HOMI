import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Camera } from 'lucide-react'
import type { AppliancePhoto } from '@/types'

interface Props {
  photos: AppliancePhoto[] | undefined
  onUpload: () => void
}

export function AppliancePhotos({ photos, onUpload }: Props) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle>Photos</CardTitle>
        <Button size="sm" variant="outline" onClick={onUpload}>
          <Camera className="h-4 w-4" /> Upload
        </Button>
      </CardHeader>
      <CardContent className="space-y-2">
        {photos?.length === 0 && <p className="text-sm text-muted-foreground">No photos.</p>}
        {photos?.map(photo => (
          <div key={photo.id} className="relative rounded-md overflow-hidden border group">
            <img
              src={`/files/photos/${photo.file_path}`}
              alt={photo.caption ?? ''}
              className="w-full h-32 object-cover"
            />
            {photo.is_primary && <Badge className="absolute top-1 right-1">Primary</Badge>}
            {photo.caption && <p className="text-xs p-1 text-muted-foreground">{photo.caption}</p>}
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
