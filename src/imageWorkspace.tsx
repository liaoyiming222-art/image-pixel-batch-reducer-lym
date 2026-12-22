import { createContext, useContext, useEffect, useRef, useState } from 'react'
import type { Dispatch, ReactNode, SetStateAction } from 'react'
import type { ImageTask } from './types'
import { createImageImportRegistry } from './imageImport'

export type ProcessMode = 'none' | 'over'
export type CompressionMode = 'convert' | 'over'

interface ImageWorkspaceValue {
  tasks: ImageTask[]
  setTasks: Dispatch<SetStateAction<ImageTask[]>>
  tasksRef: React.MutableRefObject<ImageTask[]>
  importRegistry: ReturnType<typeof createImageImportRegistry>
  compressionMode: CompressionMode
  setCompressionMode: Dispatch<SetStateAction<CompressionMode>>
  inspectorMode: ProcessMode
  setInspectorMode: Dispatch<SetStateAction<ProcessMode>>
  compressionBusy: boolean
  setCompressionBusy: (busy: boolean) => void
  limitInput: string
  edgeInput: string
  limitMB: number
  setLimitMB: (value: string | number) => void
  edgeEnabled: boolean
  edgeLimit: number
  setEdgeLimit: (value: string | number) => void
}

const ImageWorkspaceContext = createContext<ImageWorkspaceValue | null>(null)

function useLimitInput(initial: string) {
  const [input, setInput] = useState(initial)
  const update = (value: string | number) => setInput(String(value).replace(/^0+(?=\d)/, ''))
  return [input, update] as const
}

export function ImageWorkspaceProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<ImageTask[]>([])
  const tasksRef = useRef(tasks)
  const importRegistryRef = useRef<ReturnType<typeof createImageImportRegistry> | null>(null)
  if (!importRegistryRef.current) importRegistryRef.current = createImageImportRegistry(tasksRef)
  const importRegistry = importRegistryRef.current
  const [compressionMode, setCompressionMode] = useState<CompressionMode>('over')
  const [inspectorMode, setInspectorMode] = useState<ProcessMode>('over')
  const [compressionBusy, setCompressionBusy] = useState(false)
  const [limitInput, setLimitMB] = useLimitInput('2')
  const limitMB = limitInput === '' ? NaN : Number(limitInput)
  const edgeEnabled = true
  const [edgeInput, setEdgeLimit] = useLimitInput('8000')
  const edgeLimit = edgeInput === '' ? NaN : Number(edgeInput)
  const compressionSettings = compressionMode === 'convert' ? 'convert' : `over:${limitMB}:${edgeLimit}`
  const previousCompressionSettings = useRef(compressionSettings)
  useEffect(() => { tasksRef.current = tasks; importRegistry.settle() }, [tasks, importRegistry])
  useEffect(() => {
    if (previousCompressionSettings.current === compressionSettings) return
    previousCompressionSettings.current = compressionSettings
    setTasks(current => current.map(task => {
      if (task.status === 'pending') return task
      if (task.resultUrl) URL.revokeObjectURL(task.resultUrl)
      return { ...task, status: 'pending', progress: 0, result: undefined, resultUrl: undefined, resultWidth: undefined, resultHeight: undefined, error: undefined }
    }))
  }, [compressionSettings])
  useEffect(() => () => tasksRef.current.forEach(task => {
    URL.revokeObjectURL(task.previewUrl)
    if (task.resultUrl) URL.revokeObjectURL(task.resultUrl)
  }), [])
  return <ImageWorkspaceContext.Provider value={{ compressionBusy, setCompressionBusy, limitInput, edgeInput, edgeEnabled, edgeLimit, setEdgeLimit, tasks, setTasks, tasksRef, importRegistry, compressionMode, setCompressionMode, inspectorMode, setInspectorMode, limitMB, setLimitMB }}>
    {children}
  </ImageWorkspaceContext.Provider>
}

export function useImageWorkspace() {
  const value = useContext(ImageWorkspaceContext)
  if (!value) throw new Error('useImageWorkspace must be used inside ImageWorkspaceProvider')
  return value
}
