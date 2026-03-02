'use client'; // This tells Next.js this is an interactive part of the site
import { useState } from 'react';

export default function Chatbot() {
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');

    const sendMessage = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        // Add user message to the screen
        const userMsg = { role: 'user', content: input };
        setMessages(prev => [...prev, userMsg]);
        setInput('');

        // Call your secure API route
        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: input }),
            });
            const data = await response.json();
            
            // Add AI response to the screen
            setMessages(prev => [...prev, { role: 'bot', content: data.reply }]);
        } catch (error) {
            setMessages(prev => [...prev, { role: 'bot', content: "Connection error. Please try again." }]);
        }
    };

    return (
        <div className="fixed bottom-6 right-6 w-80 bg-gray-900 border border-orange-500/30 rounded-2xl shadow-2xl overflow-hidden flex flex-col">
            <div className="bg-orange-500 p-4 font-bold text-white shadow-md">Sunrise Support AI</div>
            <div className="h-64 overflow-y-auto p-4 space-y-3 bg-black">
                {messages.map((m, i) => (
                    <div key={i} className={m.role === 'user' ? 'text-right' : 'text-left'}>
                        <span className={`inline-block p-2 rounded-lg ${m.role === 'user' ? 'bg-orange-500 text-white' : 'bg-gray-800 text-amber-100'}`}>
                            {m.content}
                        </span>
                    </div>
                ))}
            </div>
            <form onSubmit={sendMessage} className="p-3 bg-gray-900 border-t border-gray-800">
                <input 
                    value={input} 
                    onChange={(e) => setInput(e.target.value)}
                    className="w-full bg-black text-white p-2 rounded-md border border-gray-700 focus:border-orange-500 outline-none"
                    placeholder="Ask a question..."
                />
            </form>
        </div>
    );
}