import { useState } from 'react'
import { api } from '@/api/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Modal } from '@/components/ui/modal'
import { Trash2, Download, FileText, AlertTriangle } from 'lucide-react'

export function Settings() {
  const [showClearConfirm, setShowClearConfirm] = useState(false)
  const [clearing, setClearing] = useState(false)
  const [clearDone, setClearDone] = useState(false)

  const handleExport = async () => {
    const data = await api.exportAll()
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'homi_export.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  const handlePdf = async (extended: boolean) => {
    const url = api.getPdfUrl(extended)
    const a = document.createElement('a')
    a.href = url
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
  }

  const handleClear = async () => {
    setClearing(true)
    try {
      await api.clearDatabase()
      setClearDone(true)
    } finally {
      setClearing(false)
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Settings</h1>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Download className="h-5 w-5" /> Export Data</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Download all your data as a JSON file for backup or transfer.
          </p>
          <Button onClick={handleExport}>
            <Download className="h-4 w-4" /> Export JSON
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><FileText className="h-5 w-5" /> Export PDF Summary</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Generate a printable PDF overview of all properties, slots, and current appliances.
          </p>
          <div className="flex gap-2">
            <Button onClick={() => handlePdf(false)}>
              <FileText className="h-4 w-4" /> Standard
            </Button>
            <Button variant="outline" onClick={() => handlePdf(true)}>
              <FileText className="h-4 w-4" /> Extended (with lineage)
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="border-red-300 dark:border-red-800">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-red-600"><Trash2 className="h-5 w-5" /> Danger Zone</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Permanently delete all properties, slots, appliances, and related data. This cannot be undone.
          </p>
          <Button variant="destructive" onClick={() => setShowClearConfirm(true)}>
            <Trash2 className="h-4 w-4" /> Clear Database
          </Button>
        </CardContent>
      </Card>

      <Modal open={showClearConfirm} onClose={() => { if (!clearing) setShowClearConfirm(false) }} title="Clear Database?">
        <div className="space-y-4">
          {clearDone ? (
            <div className="space-y-3">
              <p className="text-sm">Database cleared successfully. The page will reload.</p>
              <Button onClick={() => window.location.reload()} className="w-full">Reload</Button>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-2 text-amber-600">
                <AlertTriangle className="h-5 w-5" />
                <p className="text-sm font-medium">This will permanently delete ALL data.</p>
              </div>
              <p className="text-sm text-muted-foreground">
                All properties, slots, appliances, maintenance tasks, repairs, and photos will be removed.
              </p>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setShowClearConfirm(false)} className="flex-1">Cancel</Button>
                <Button variant="destructive" onClick={handleClear} disabled={clearing} className="flex-1">
                  {clearing ? 'Clearing...' : 'Yes, Delete Everything'}
                </Button>
              </div>
            </>
          )}
        </div>
      </Modal>
    </div>
  )
}
