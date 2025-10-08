import React, { useState, useMemo, useCallback } from 'react';
import { Tool, HistoryItem } from './types';
import { Header } from './components/Header';
import { UrlAnalyzer } from './components/UrlAnalyzer';
import { EmailAnalyzer } from './components/EmailAnalyzer';
import { CodeScanner } from './components/CodeScanner';
import { PingTool } from './components/PingTool';
import { HistoryPanel } from './components/HistoryPanel';
import { ComparisonView } from './components/ComparisonView';

const LinkIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
    </svg>
);
const MailIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    </svg>
);
const CodeIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
    </svg>
);
const PingIcon: React.FC<{ className?: string }> = ({ className }) => (
     <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.111 16.556a5.5 5.5 0 017.778 0M12 20v.01m-7.071-7.071a10 10 0 0114.142 0M1.414 8.414a15 15 0 0121.172 0" />
    </svg>
);


export const toolIcons: Record<Tool, React.FC<{ className?: string }>> = {
    [Tool.URL]: LinkIcon,
    [Tool.Email]: MailIcon,
    [Tool.Code]: CodeIcon,
    [Tool.Ping]: PingIcon,
};

const App: React.FC = () => {
    const [activeTool, setActiveTool] = useState<Tool>(Tool.URL);
    const [history, setHistory] = useState<HistoryItem[]>([]);
    const [comparisonPair, setComparisonPair] = useState<[string, string] | null>(null);

    const handleAnalysisComplete = useCallback((item: Omit<HistoryItem, 'id' | 'timestamp'>) => {
        const newHistoryItem: HistoryItem = {
            ...item,
            id: `scan-${Date.now()}-${Math.random().toString(36).substring(7)}`,
            timestamp: new Date(),
        };
        setHistory(prev => [newHistoryItem, ...prev]);
    }, []);

    const handleStartCompare = useCallback((id1: string, id2: string) => {
        setComparisonPair([id1, id2]);
    }, []);
    
    const handleEndCompare = useCallback(() => {
        setComparisonPair(null);
    }, []);

    const comparisonItems = useMemo(() => {
        if (!comparisonPair) return null;
        const item1 = history.find(h => h.id === comparisonPair[0]);
        const item2 = history.find(h => h.id === comparisonPair[1]);
        if (item1 && item2) {
            return [item1, item2] as [HistoryItem, HistoryItem];
        }
        return null;
    }, [comparisonPair, history]);

    const renderActiveTool = () => {
        const props = { onAnalysisComplete: handleAnalysisComplete };
        switch (activeTool) {
            case Tool.URL:
                return <UrlAnalyzer {...props} />;
            case Tool.Email:
                return <EmailAnalyzer {...props} />;
            case Tool.Code:
                return <CodeScanner {...props} />;
            case Tool.Ping:
                return <PingTool {...props} />;
            default:
                return <UrlAnalyzer {...props} />;
        }
    };
    
    const memoizedActiveTool = useMemo(renderActiveTool, [activeTool, handleAnalysisComplete]);

    return (
        <div className="min-h-screen bg-sentinel-blue font-mono">
            <Header />
            <main className="container mx-auto p-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                    <aside className="md:col-span-1">
                        <div className="sticky top-4 flex flex-col gap-4">
                            <nav className="flex flex-col space-y-2">
                                {(Object.values(Tool) as Tool[]).map((tool) => {
                                    const Icon = toolIcons[tool];
                                    const isActive = activeTool === tool;
                                    return (
                                        <button
                                            key={tool}
                                            onClick={() => setActiveTool(tool)}
                                            className={`flex items-center p-4 rounded-none border-l-4 text-left transition-all duration-300 text-lg ${
                                                isActive
                                                    ? 'border-sentinel-cyan text-sentinel-cyan bg-sentinel-cyan/10'
                                                    : 'border-transparent text-sentinel-gray hover:bg-sentinel-blue-light hover:text-white'
                                            }`}
                                        >
                                            <Icon className="h-6 w-6 mr-3"/>
                                            {tool}
                                        </button>
                                    );
                                })}
                            </nav>
                             <HistoryPanel history={history} onCompare={handleStartCompare} />
                        </div>
                    </aside>
                    <div className="md:col-span-3 bg-sentinel-blue-light/50 rounded-none border border-dashed border-sentinel-blue-light">
                        {memoizedActiveTool}
                    </div>
                </div>
            </main>
             <footer className="text-center p-4 mt-8 text-sm text-sentinel-gray/50">
                <p>&copy; {new Date().getFullYear()} Gemini Cyber Sentinel. AI-powered threat detection.</p>
            </footer>

            {comparisonItems && (
                <ComparisonView 
                    item1={comparisonItems[0]} 
                    item2={comparisonItems[1]} 
                    onClose={handleEndCompare} 
                />
            )}
        </div>
    );
};

export default App;