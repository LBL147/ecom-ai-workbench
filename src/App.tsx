import { Routes, Route } from 'react-router-dom'
import { Layout } from './components/Layout'
import { Workspace } from './pages/Workspace'
import { TemplateLibrary } from './pages/TemplateLibrary'
import { MaterialLibrary } from './pages/MaterialLibrary'
import { BatchImport } from './pages/BatchImport'
import { History } from './pages/History'
import { Settings } from './pages/Settings'
import { TextToImage } from './pages/TextToImage'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Workspace />} />
        <Route path="batch" element={<BatchImport />} />
        <Route path="templates" element={<TemplateLibrary />} />
        <Route path="materials" element={<MaterialLibrary />} />
        <Route path="history" element={<History />} />
        <Route path="settings" element={<Settings />} />
        <Route path="text-to-image" element={<TextToImage />} />
      </Route>
    </Routes>
  )
}
