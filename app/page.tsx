"use client"

import type React from "react"
import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Send, Sparkles, LogOut } from "lucide-react"
import { ModeToggle } from "@/components/theme-toggle"
import { useAuth } from "@/components/auth-provider"
import { useRouter } from "next/navigation"
import { auth } from "@/lib/firebase"

interface Message {
  text: string
  from: "user" | "bot"
  timestamp: Date
}

function getSessionId() {
  if (typeof window === "undefined") return ""
  let sessionId = localStorage.getItem("n8n-chat-sessionId")
  if (!sessionId) {
    sessionId = crypto.randomUUID()
    localStorage.setItem("n8n-chat-sessionId", sessionId)
  }
  return sessionId
}

function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [sessionId, setSessionId] = useState<string>("")
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    setMessages([
      {
        text: "👋 Hola, soy Javier, tu asistente de Cielo Pop.\npuedo ayudarte con estas funciones:\n\n• Agendar Jornada 🎬\n• Agendar Reunión 🤝\n• Ver Agenda 📅\n• Cambiar o Eliminar Eventos ✏️🗑️\n• Registrar Ingreso/Egreso 💰\n• Ver Finanzas 📊",
        from: "bot",
        timestamp: new Date(),
      },
    ])
  }, [])

  useEffect(() => {
    setSessionId(getSessionId())
  }, [])

  const sendMessage = async () => {
    const text = input.trim()
    if (!text || isLoading || !sessionId) return

    const userMessage: Message = {
      text,
      from: "user",
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput("")
    setIsLoading(true)

    try {
      const payload = { chatInput: text, sessionId }
      console.log("[n8n] Payload to send:", JSON.stringify(payload))

      const res = await fetch("https://avifrankieea.app.n8n.cloud/webhook/5f40897e-081c-49c8-bdbd-2ed10bcb666b/chat", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Accept": "application/json",
          "Access-Control-Allow-Origin": "*"
        },
        mode: "cors",
        body: JSON.stringify(payload),
      })

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }

      console.log("[n8n] Response status:", res.status)
      console.log("[n8n] Response ok:", res.ok)

      const rawResponse = await res.text()
      console.log("[n8n] Raw response text:", rawResponse)

      let data: any = null
      let botText = "No pude procesar la respuesta 😅"

      try {
        data = JSON.parse(rawResponse)
        console.log("[n8n] Parsed JSON response:", data)
      } catch (jsonErr) {
        console.error("[n8n] Error parsing JSON:", jsonErr)
        botText = "Respuesta inválida del servidor: " + rawResponse
      }

      // El widget de n8n espera la respuesta en .text, .output, .response, .message, .data, o .answer
      if (data) {
        if (typeof data === "string") {
          botText = data
        } else if (data?.text) {
          botText = data.text
        } else if (data?.output) {
          botText = data.output
        } else if (data?.response) {
          botText = data.response
        } else if (data?.message) {
          botText = data.message
        } else if (data?.data) {
          if (typeof data.data === "string") {
            botText = data.data
          } else if (data.data?.answer) {
            botText = data.data.answer
          } else {
            botText = JSON.stringify(data.data)
          }
        } else if (data?.answer) {
          botText = data.answer
        } else {
          botText = JSON.stringify(data)
        }
      }

      console.log("[n8n] Final bot text:", botText)

      const botMessage: Message = {
        text: botText,
        from: "bot",
        timestamp: new Date(),
      }

      setMessages((prev) => [...prev, botMessage])
    } catch (err) {
      console.error("[n8n] Error details:", err)
      console.error("[n8n] Error message:", err instanceof Error ? err.message : String(err))

      const errorMessage: Message = {
        text: "Error al conectar con el asistente ⚙️",
        from: "bot",
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  return (
    <div className="flex h-screen w-full flex-col bg-gradient-to-br from-blue-50 via-orange-50/30 to-blue-100 dark:from-gray-900 dark:via-gray-800/30 dark:to-gray-900">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-orange-400/5 to-blue-600/10 animate-gradient" />

      <div className="relative z-10 flex h-full flex-col">
        {/* Header */}
        <header className="border-b border-border/50 bg-white/80 px-6 py-4 backdrop-blur-xl dark:bg-gray-950/80">
          <div className="mx-auto max-w-4xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-orange-500 shadow-lg animate-pulse-glow">
                  <Sparkles className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h1 className="bg-gradient-to-r from-blue-700 to-orange-600 bg-clip-text text-xl font-bold text-transparent dark:from-blue-400 dark:to-orange-400">
                    Cielo Pop
                  </h1>
                  <p className="text-sm text-muted-foreground">Asistente interno</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <ModeToggle />
                <Button variant="ghost" size="icon" onClick={() => auth.signOut()}>
                  <LogOut className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </header>

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          <div className="mx-auto max-w-4xl space-y-4">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex animate-fade-in-up ${message.from === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[75%] rounded-2xl px-4 py-3 shadow-lg transition-all duration-300 hover:scale-[1.02] ${
                    message.from === "user"
                      ? "bg-gradient-to-br from-blue-600 to-orange-500 text-white"
                      : "bg-white/90 text-foreground backdrop-blur-sm dark:bg-gray-800/90"
                  }`}
                >
                  <div className="text-sm leading-relaxed" style={{ whiteSpace: 'pre-wrap' }}>{message.text}</div>
                </div>
              </div>
                        ))}

            {isLoading && (
              <div className="flex animate-fade-in-up justify-start">
                <div className="max-w-[75%] rounded-2xl bg-white/90 px-4 py-3 shadow-lg backdrop-blur-sm dark:bg-gray-800/90">
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 animate-bounce rounded-full bg-gradient-to-r from-blue-600 to-orange-500 [animation-delay:-0.3s]"></div>
                    <div className="h-2 w-2 animate-bounce rounded-full bg-gradient-to-r from-blue-600 to-orange-500 [animation-delay:-0.15s]"></div>
                    <div className="h-2 w-2 animate-bounce rounded-full bg-gradient-to-r from-blue-600 to-orange-500"></div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Area */}
        <div className="border-t border-border/50 bg-white/80 px-6 py-4 backdrop-blur-xl dark:bg-gray-950/80">
          <div className="mx-auto flex max-w-4xl items-center gap-3">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Escribí tu mensaje..."
              disabled={isLoading}
              className="flex-1 border-border/50 bg-white/90 shadow-sm transition-all duration-300 focus:shadow-md dark:bg-gray-800/90"
            />
            <Button
              onClick={sendMessage}
              disabled={isLoading || !input.trim()}
              size="icon"
              className="shrink-0 bg-gradient-to-br from-blue-600 to-orange-500 shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-xl disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              <span className="sr-only">Enviar mensaje</span>
            </Button>
          </div>
        </div>
        {/* Footer */}
        <footer className="py-4 px-6 text-center text-sm text-muted-foreground">
            <div className="mx-auto max-w-4xl">
                <p>&copy; {new Date().getFullYear()} CieloPop. Todos los derechos reservados.</p>
            </div>
        </footer>
      </div>
    </div>
  )
}

export default function ProtectedChatPage() {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login")
    }
  }, [user, loading, router])

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Cargando...</div>
  }

  if (user) {
    return <ChatPage />
  }

  return null
}