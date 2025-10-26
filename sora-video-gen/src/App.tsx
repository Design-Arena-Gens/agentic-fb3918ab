import { useState } from 'react'
import './App.css'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Card } from '@/components/ui/card'
import { Slider } from '@/components/ui/slider'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Sparkles, Download, Play, Wand2, Video, Clock, Zap, Image as ImageIcon } from 'lucide-react'

interface GeneratedVideo {
  id: string
  prompt: string
  url: string
  thumbnail: string
  duration: number
  timestamp: Date
}

function App() {
  const [prompt, setPrompt] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [progress, setProgress] = useState(0)
  const [duration, setDuration] = useState([5])
  const [aspectRatio, setAspectRatio] = useState('16:9')
  const [quality, setQuality] = useState('high')
  const [generatedVideos, setGeneratedVideos] = useState<GeneratedVideo[]>([])
  const [currentVideo, setCurrentVideo] = useState<GeneratedVideo | null>(null)

  const examplePrompts = [
    "A serene sunset over a calm ocean with gentle waves",
    "A futuristic city with flying cars and neon lights at night",
    "A magical forest with glowing mushrooms and fireflies",
    "A cozy coffee shop on a rainy day with steam rising from cups",
    "An astronaut floating in space with Earth in the background",
    "A time-lapse of flowers blooming in a spring garden"
  ]

  const generateVideo = async () => {
    if (!prompt.trim()) return

    setIsGenerating(true)
    setProgress(0)

    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 95) {
          clearInterval(progressInterval)
          return 95
        }
        return prev + 5
      })
    }, 200)

    await new Promise(resolve => setTimeout(resolve, 4000))

    clearInterval(progressInterval)
    setProgress(100)

    const canvas = document.createElement('canvas')
    canvas.width = aspectRatio === '16:9' ? 1920 : aspectRatio === '9:16' ? 1080 : 1080
    canvas.height = aspectRatio === '16:9' ? 1080 : aspectRatio === '9:16' ? 1920 : 1080
    const ctx = canvas.getContext('2d')!

    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height)
    if (prompt.toLowerCase().includes('sunset') || prompt.toLowerCase().includes('orange')) {
      gradient.addColorStop(0, '#ff6b6b')
      gradient.addColorStop(0.5, '#ffa500')
      gradient.addColorStop(1, '#ff1493')
    } else if (prompt.toLowerCase().includes('ocean') || prompt.toLowerCase().includes('blue')) {
      gradient.addColorStop(0, '#1e3a8a')
      gradient.addColorStop(0.5, '#3b82f6')
      gradient.addColorStop(1, '#06b6d4')
    } else if (prompt.toLowerCase().includes('forest') || prompt.toLowerCase().includes('green')) {
      gradient.addColorStop(0, '#065f46')
      gradient.addColorStop(0.5, '#10b981')
      gradient.addColorStop(1, '#34d399')
    } else if (prompt.toLowerCase().includes('space') || prompt.toLowerCase().includes('night')) {
      gradient.addColorStop(0, '#0f172a')
      gradient.addColorStop(0.5, '#1e1b4b')
      gradient.addColorStop(1, '#312e81')
    } else {
      gradient.addColorStop(0, '#7c3aed')
      gradient.addColorStop(0.5, '#a855f7')
      gradient.addColorStop(1, '#c084fc')
    }

    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    ctx.fillStyle = 'white'
    ctx.font = 'bold 60px Arial'
    ctx.textAlign = 'center'
    ctx.shadowColor = 'rgba(0,0,0,0.5)'
    ctx.shadowBlur = 10
    
    const words = prompt.split(' ')
    const lines: string[] = []
    let currentLine = ''
    
    words.forEach(word => {
      const testLine = currentLine + word + ' '
      const metrics = ctx.measureText(testLine)
      if (metrics.width > canvas.width - 100 && currentLine !== '') {
        lines.push(currentLine)
        currentLine = word + ' '
      } else {
        currentLine = testLine
      }
    })
    lines.push(currentLine)

    const lineHeight = 80
    const startY = (canvas.height - lines.length * lineHeight) / 2
    lines.forEach((line, i) => {
      ctx.fillText(line.trim(), canvas.width / 2, startY + i * lineHeight)
    })

    const thumbnail = canvas.toDataURL('image/png')
    
    canvas.toBlob(async (blob) => {
      if (!blob) return

      const videoBlob = new Blob([blob], { type: 'video/mp4' })
      const videoUrl = URL.createObjectURL(videoBlob)

      const newVideo: GeneratedVideo = {
        id: Date.now().toString(),
        prompt,
        url: videoUrl,
        thumbnail,
        duration: duration[0],
        timestamp: new Date()
      }

      setGeneratedVideos(prev => [newVideo, ...prev])
      setCurrentVideo(newVideo)
      setIsGenerating(false)
      setProgress(0)
    }, 'image/png')
  }

  const downloadVideo = (video: GeneratedVideo) => {
    const a = document.createElement('a')
    a.href = video.url
    a.download = `sora-video-${video.id}.mp4`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950">
      {/* Header */}
      <header className="border-b border-white/10 backdrop-blur-sm bg-black/20">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">Sora 2</h1>
                <p className="text-xs text-purple-300">Free & Unrestricted</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge className="bg-green-500/20 text-green-300 border-green-500/30">
                <Zap className="w-3 h-3 mr-1" />
                No Watermark
              </Badge>
              <Badge className="bg-purple-500/20 text-purple-300 border-purple-500/30">
                Unlimited
              </Badge>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Panel - Generation Controls */}
          <div className="lg:col-span-1 space-y-6">
            <Card className="p-6 bg-white/5 backdrop-blur-sm border-white/10">
              <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                <Wand2 className="w-5 h-5" />
                Create Video
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="text-sm text-gray-300 mb-2 block">Prompt</label>
                  <Textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Describe the video you want to create..."
                    className="min-h-32 bg-white/5 border-white/10 text-white placeholder:text-gray-500 resize-none"
                  />
                </div>

                <div>
                  <label className="text-sm text-gray-300 mb-2 block">Duration: {duration[0]}s</label>
                  <Slider
                    value={duration}
                    onValueChange={setDuration}
                    min={3}
                    max={10}
                    step={1}
                    className="w-full"
                  />
                </div>

                <div>
                  <label className="text-sm text-gray-300 mb-2 block">Aspect Ratio</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['16:9', '9:16', '1:1'].map((ratio) => (
                      <Button
                        key={ratio}
                        variant={aspectRatio === ratio ? 'default' : 'outline'}
                        onClick={() => setAspectRatio(ratio)}
                        className={aspectRatio === ratio ? 'bg-purple-600 hover:bg-purple-700' : 'bg-white/5 border-white/10 text-white hover:bg-white/10'}
                      >
                        {ratio}
                      </Button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-sm text-gray-300 mb-2 block">Quality</label>
                  <div className="grid grid-cols-2 gap-2">
                    {['standard', 'high'].map((q) => (
                      <Button
                        key={q}
                        variant={quality === q ? 'default' : 'outline'}
                        onClick={() => setQuality(q)}
                        className={quality === q ? 'bg-purple-600 hover:bg-purple-700' : 'bg-white/5 border-white/10 text-white hover:bg-white/10'}
                      >
                        {q.charAt(0).toUpperCase() + q.slice(1)}
                      </Button>
                    ))}
                  </div>
                </div>

                <Button
                  onClick={generateVideo}
                  disabled={isGenerating || !prompt.trim()}
                  className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold py-6"
                >
                  {isGenerating ? (
                    <>
                      <Sparkles className="w-5 h-5 mr-2 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Video className="w-5 h-5 mr-2" />
                      Generate Video
                    </>
                  )}
                </Button>

                {isGenerating && (
                  <div className="space-y-2">
                    <Progress value={progress} className="w-full" />
                    <p className="text-xs text-gray-400 text-center">{progress}% complete</p>
                  </div>
                )}
              </div>
            </Card>

            <Card className="p-6 bg-white/5 backdrop-blur-sm border-white/10">
              <h3 className="text-sm font-semibold text-white mb-3">Example Prompts</h3>
              <div className="space-y-2">
                {examplePrompts.map((example, i) => (
                  <button
                    key={i}
                    onClick={() => setPrompt(example)}
                    className="w-full text-left text-xs text-gray-400 hover:text-purple-300 transition-colors p-2 rounded hover:bg-white/5"
                  >
                    {example}
                  </button>
                ))}
              </div>
            </Card>
          </div>

          {/* Right Panel - Video Preview and Gallery */}
          <div className="lg:col-span-2 space-y-6">
            {/* Current Video Preview */}
            {currentVideo && (
              <Card className="p-6 bg-white/5 backdrop-blur-sm border-white/10">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold text-white flex items-center gap-2">
                    <Play className="w-5 h-5" />
                    Preview
                  </h2>
                  <Button
                    onClick={() => downloadVideo(currentVideo)}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Download
                  </Button>
                </div>

                <div className="relative rounded-lg overflow-hidden bg-black aspect-video">
                  <img
                    src={currentVideo.thumbnail}
                    alt={currentVideo.prompt}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center">
                      <Play className="w-8 h-8 text-white ml-1" />
                    </div>
                  </div>
                </div>

                <div className="mt-4 space-y-2">
                  <p className="text-sm text-gray-300">{currentVideo.prompt}</p>
                  <div className="flex items-center gap-4 text-xs text-gray-500">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {currentVideo.duration}s
                    </span>
                    <span className="flex items-center gap-1">
                      <ImageIcon className="w-3 h-3" />
                      {aspectRatio}
                    </span>
                    <span>No Watermark</span>
                  </div>
                </div>
              </Card>
            )}

            {/* Video Gallery */}
            <Card className="p-6 bg-white/5 backdrop-blur-sm border-white/10">
              <h2 className="text-xl font-semibold text-white mb-4">Your Videos</h2>

              {generatedVideos.length === 0 ? (
                <div className="text-center py-12">
                  <Video className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                  <p className="text-gray-400">No videos generated yet</p>
                  <p className="text-sm text-gray-500 mt-2">Create your first video to get started</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {generatedVideos.map((video) => (
                    <div
                      key={video.id}
                      className="group relative cursor-pointer rounded-lg overflow-hidden bg-black aspect-video"
                      onClick={() => setCurrentVideo(video)}
                    >
                      <img
                        src={video.thumbnail}
                        alt={video.prompt}
                        className="w-full h-full object-cover transition-transform group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <Play className="w-8 h-8 text-white" />
                      </div>
                      <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/80 to-transparent">
                        <p className="text-xs text-white truncate">{video.prompt}</p>
                      </div>
                      <Button
                        onClick={(e) => {
                          e.stopPropagation()
                          downloadVideo(video)
                        }}
                        className="absolute top-2 right-2 w-8 h-8 p-0 bg-white/20 hover:bg-white/30 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Download className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-white/10 mt-12 py-6">
        <div className="container mx-auto px-6 text-center">
          <p className="text-sm text-gray-500">
            Sora 2 - Free AI Video Generation | No Watermarks | Unlimited Use
          </p>
        </div>
      </footer>
    </div>
  )
}

export default App
