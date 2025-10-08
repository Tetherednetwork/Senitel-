import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GoogleGenAI, Chat } from "@google/genai";
import { Tool, ThreatAnalysisResult, CodeAnalysisResult, UrlAnalysisResult, PingResult, ChatMessage } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SendIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
        <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
    </svg>
);

const AiIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-sentinel-cyan" viewBox="0 0 20 20" fill="currentColor">
      <path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd" />
    </svg>
);


export const ChatInterface: React.FC<{
    analysisContext: {
        tool: Tool;
        content: string;
        result: ThreatAnalysisResult | CodeAnalysisResult | UrlAnalysisResult | PingResult;
    }
}> = ({ analysisContext }) => {
    const [chat, setChat] = useState<Chat | null>(null);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const systemInstruction = `You are a helpful cybersecurity expert assistant. The user has just performed an analysis and you are now in a follow-up conversation about it.
        Here is the original analysis context:
        - Tool Used: ${analysisContext.tool}
        - User Input: """${analysisContext.content}"""
        - Analysis Result: """${JSON.stringify(analysisContext.result, null, 2)}"""

        Do not repeat the context unless asked. Keep your answers concise and helpful.`;

        const newChat = ai.chats.create({
            model: 'gemini-2.5-flash',
            config: {
                systemInstruction: systemInstruction,
                temperature: 0.5
            }
        });
        setChat(newChat);

        const getInitialMessage = async () => {
            setIsLoading(true);
            try {
                 const response = await newChat.sendMessage({ message: "Please provide a brief, one-sentence greeting to start our conversation based on your role." });
                 setMessages([{ role: 'model', text: response.text }]);
            } catch (error) {
                 console.error("Chat init error:", error);
                 setMessages([{ role: 'model', text: "Hello! I've reviewed the analysis. How can I assist you further?" }]);
            } finally {
                setIsLoading(false);
            }
        };

        getInitialMessage();

    }, [analysisContext]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(scrollToBottom, [messages]);

    const handleSendMessage = useCallback(async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isLoading || !chat) return;

        const userMessage: ChatMessage = { role: 'user', text: input };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        try {
            const response = await chat.sendMessage({ message: input });
            const modelMessage: ChatMessage = { role: 'model', text: response.text };
            setMessages(prev => [...prev, modelMessage]);
        } catch (error) {
            console.error("Chat error:", error);
            const errorMessage: ChatMessage = { role: 'model', text: "Sorry, I encountered an error. Please try again." };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    }, [input, isLoading, chat]);

    return (
        <div className="mt-6 border-t border-dashed border-sentinel-cyan/20 pt-6 animate-fade-in">
            <h3 className="text-xl font-bold text-white mb-4">Interactive Analysis Chat</h3>
            <div className="bg-sentinel-blue/50 p-4 rounded-none h-80 overflow-y-auto flex flex-col space-y-4">
                {messages.map((msg, index) => (
                    <div key={index} className={`flex items-start gap-3 w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        {msg.role === 'model' && (
                            <div className="w-8 h-8 rounded-full bg-sentinel-cyan/10 border border-dashed border-sentinel-cyan/30 flex items-center justify-center flex-shrink-0">
                                <AiIcon />
                            </div>
                        )}
                        <div className={`max-w-xl p-3 rounded-none text-white ${msg.role === 'user' ? 'bg-sentinel-cyan/20' : 'bg-sentinel-blue-light'}`}>
                            <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
                        </div>
                    </div>
                ))}
                {isLoading && messages.length > 0 && messages[messages.length-1].role === 'user' && (
                    <div className="flex items-start gap-3 justify-start">
                        <div className="w-8 h-8 rounded-full bg-sentinel-cyan/10 border border-dashed border-sentinel-cyan/30 flex items-center justify-center flex-shrink-0">
                            <AiIcon />
                        </div>
                        <div className="max-w-md p-3 rounded-none text-white bg-sentinel-blue-light">
                            <div className="flex items-center gap-2">
                                <span className="w-2 h-2 bg-sentinel-cyan rounded-full animate-pulse"></span>
                                <span className="w-2 h-2 bg-sentinel-cyan rounded-full animate-pulse [animation-delay:0.2s]"></span>
                                <span className="w-2 h-2 bg-sentinel-cyan rounded-full animate-pulse [animation-delay:0.4s]"></span>
                            </div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>
            <form onSubmit={handleSendMessage} className="mt-4 flex items-center gap-4">
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask a follow-up question..."
                    className="flex-grow bg-transparent border-0 border-b-2 border-sentinel-gray focus:border-sentinel-cyan text-white rounded-none p-3 transition duration-300 focus:outline-none focus:ring-0"
                    disabled={isLoading}
                />
                <button
                    type="submit"
                    aria-label="Send message"
                    disabled={isLoading || !input.trim()}
                    className="bg-sentinel-cyan text-sentinel-blue font-bold p-3 rounded-none hover:bg-opacity-80 transition duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                   <SendIcon />
                </button>
            </form>
        </div>
    );
};
