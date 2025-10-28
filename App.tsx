import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Send, Shield, Sparkles, Bot, User, Book, Heart } from 'lucide-react';

type Role = 'user' | 'assistant' | 'system';
type Message = { role: Role; content: string; };

const LOGO_URL = '/logo-respira-libre.png';
const ESLOGAN = 'Por una comunidad más sana, consciente y libre de humo y aerosol';

const START_PROMPT = `Bienvenido/a a Respira Libre.
Este chat te acompaña sin juicios y con evidencia científica para resolver dudas sobre vapeo/tabaco, ayudarte a reducir el consumo y darte apoyo emocional cuando lo necesites.
Cuéntame: ¿qué te gustaría lograr (informarte, reducir, dejar) y qué te preocupa más ahora mismo?`;

export default function App(){
  const [messages, setMessages] = useState<Message[]>([
    { role: 'system', content: 'Respira Libre — IA con tres modos de respuesta: Empático, Científico, Motivacional.'},
    { role: 'assistant', content: START_PROMPT }
  ]);
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<'auto' | 'empatico' | 'cientifico' | 'motivacional'>('auto');
  const [loading, setLoading] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(()=>{
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, loading]);

  const send = async () => {
    const text = input.trim();
    if(!text) return;
    setInput('');
    const newMessages = [...messages, { role: 'user', content: text }];
    setMessages(newMessages);
    setLoading(true);
    try{
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages,
          mode, // auto/empatico/cientifico/motivacional
        })
      });
      if(!res.ok){
        throw new Error(`Error ${res.status}`);
      }
      const data = await res.json();
      setMessages(m => [...m, { role: 'assistant', content: data.reply }]);
    }catch(err){
      setMessages(m => [...m, { role: 'assistant', content: 'Lo siento, hubo un problema contactando al servidor. Revisa que el backend esté corriendo en http://localhost:8000.' }]);
    }finally{
      setLoading(false);
    }
  };

  const onKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if(e.key === 'Enter' && !e.shiftKey){
      e.preventDefault();
      send();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 to-white text-gray-900">
      <div className="max-w-3xl mx-auto p-6 h-screen flex flex-col">
        <header className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-emerald-600 rounded-2xl flex items-center justify-center overflow-hidden">
              <img src={LOGO_URL} alt="Logo Respira Libre" className="w-full h-full object-contain" onError={(e)=>{(e.target as HTMLImageElement).style.display='none';}}/>
            </div>
            <div>
              <h1 className="text-2xl font-bold">Respira Libre — Chat</h1>
              <p className="text-sm text-gray-600">{ESLOGAN}</p>
            </div>
          </div>
          <span className="inline-flex items-center text-sm px-2 py-1 rounded-full bg-emerald-100 text-emerald-900">
            <Shield className="w-4 h-4 mr-1"/> Privacidad primero
          </span>
        </header>

        <div className="mb-4 rounded-xl border bg-white p-4">
          <p className="text-sm text-gray-700">
            Este chat puede responder en tres tonos: <strong>Empático</strong>, <strong>Científico</strong> y <strong>Motivacional</strong>.
            Usa el selector para fijar un tono o deja <em>Auto</em> para que la IA lo elija según tu mensaje.
          </p>
          <div className="mt-2 flex gap-2 flex-wrap">
            <ModePill active={mode==='auto'} onClick={()=>setMode('auto')} icon={<Sparkles className="w-4 h-4" />} label="Auto" />
            <ModePill active={mode==='empatico'} onClick={()=>setMode('empatico')} icon={<Heart className="w-4 h-4" />} label="Empático" />
            <ModePill active={mode==='cientifico'} onClick={()=>setMode('cientifico')} icon={<Book className="w-4 h-4" />} label="Científico" />
            <ModePill active={mode==='motivacional'} onClick={()=>setMode('motivacional')} icon={<Sparkles className="w-4 h-4" />} label="Motivacional" />
          </div>
        </div>

        <div ref={listRef} className="flex-1 overflow-auto rounded-xl border bg-white p-4">
          {messages.filter(m => m.role !== 'system').map((m, i) => (
            <motion.div
              key={i}
              initial={{opacity:0, y: 8}}
              animate={{opacity:1, y:0}}
              className={`mb-3 flex ${m.role==='assistant' ? 'justify-start' : 'justify-end'}`}
            >
              <div className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm leading-relaxed
                ${m.role==='assistant' ? 'bg-emerald-50 text-gray-900 border border-emerald-100' : 'bg-emerald-600 text-white'}`}>
                <div className="flex items-center gap-2 mb-1 text-xs opacity-80">
                  {m.role==='assistant' ? <Bot className="w-3 h-3"/> : <User className="w-3 h-3" />}
                  <span>{m.role==='assistant' ? 'Respira Libre' : 'Tú'}</span>
                </div>
                <div className="whitespace-pre-wrap">{m.content}</div>
              </div>
            </motion.div>
          ))}
          {loading && (
            <div className="text-xs text-gray-500">Escribiendo…</div>
          )}
        </div>

        <div className="mt-4 flex items-end gap-2">
          <textarea
            className="flex-1 border rounded-2xl p-3 bg-white min-h-[56px]"
            placeholder="Escribe tu mensaje… (Enter para enviar, Shift+Enter para salto de línea)"
            value={input}
            onChange={(e)=>setInput(e.target.value)}
            onKeyDown={onKey}
          />
          <button onClick={send} className="px-4 py-3 rounded-2xl text-white bg-emerald-600 hover:bg-emerald-700 flex items-center gap-2">
            <Send className="w-4 h-4" /> Enviar
          </button>
        </div>

        <footer className="text-xs text-gray-500 mt-3">
          <p>Prototipo educativo. Para urgencias emocionales o crisis, contacta a Bienestar Universitario o a tu servicio de salud.</p>
        </footer>
      </div>
    </div>
  );
}

function ModePill({ active, onClick, icon, label }:{ active:boolean; onClick:()=>void; icon:React.ReactNode; label:string }){
  return (
    <button onClick={onClick} className={`inline-flex items-center gap-1 px-3 py-1 rounded-full border ${active ? 'bg-emerald-600 text-white border-emerald-700' : 'bg-white text-gray-800 border-gray-200'}`}>
      {icon}{label}
    </button>
  )
}
