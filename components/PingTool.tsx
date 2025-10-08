import React, { useState, useCallback } from 'react';
import { analyzeContent } from '../services/geminiService';
import { Tool, HistoryItem, PingResult } from '../types';
import { Loader } from './Loader';
import { AnalysisResult } from './AnalysisResult';

const PingIconSvg: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 absolute top-1/2 left-3 -translate-y-1/2 text-sentinel-gray" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.111 16.556a5.5 5.5 0 017.778 0M12 20v.01m-7.071-7.071a10 10 0 0114.142 0M1.414 8.414a15 15 0 0121.172 0" />
    </svg>
);


export const PingTool: React.FC<{ onAnalysisComplete: (item: Omit<HistoryItem, 'id' | 'timestamp'>) => void }> = ({ onAnalysisComplete }) => {
    const [host, setHost] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState<PingResult | null>(null);
    const [error, setError] = useState<string | null>(null);

    const handleAnalyze = useCallback(async () => {
        if (!host.trim()) {
            setError('Please enter a host or IP address to ping.');
            return;
        }

        setIsLoading(true);
        setError(null);
        setResult(null);

        try {
            const analysisResult = await analyzeContent(Tool.Ping, host) as PingResult;
            setResult(analysisResult);
            onAnalysisComplete({
                tool: Tool.Ping,
                content: host,
                result: analysisResult,
            });
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An unknown error occurred.');
        } finally {
            setIsLoading(false);
        }
    }, [host, onAnalysisComplete]);

    const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'Enter') {
            handleAnalyze();
        }
    };

    return (
        <div className="p-6">
            <h2 className="text-3xl font-bold text-white mb-2">Network Ping Utility</h2>
            <p className="text-sentinel-gray mb-6">Enter a domain or IP address to check its reachability and response time.</p>

            <div className="flex items-center gap-4">
                <div className="relative flex-grow">
                    <PingIconSvg />
                    <input
                        type="text"
                        value={host}
                        onChange={(e) => setHost(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="google.com or 8.8.8.8"
                        className="w-full bg-transparent border-0 border-b-2 border-sentinel-gray focus:border-sentinel-cyan text-white rounded-none p-3 pl-10 transition duration-300 focus:outline-none focus:ring-0"
                        disabled={isLoading}
                    />
                </div>
                <button
                    onClick={handleAnalyze}
                    disabled={isLoading || !host}
                    className="bg-sentinel-cyan text-sentinel-blue font-bold py-3 px-6 rounded-none hover:bg-opacity-80 transition duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center min-w-[150px]"
                >
                    {isLoading ? 'Pinging...' : 'Ping Host'}
                </button>
            </div>

            {error && <div className="mt-4 text-center p-3 bg-sentinel-red/20 text-sentinel-red rounded-none">{error}</div>}
            
            <div className="mt-8">
                {isLoading && <Loader message="Pinging host..."/>}
                {result && <AnalysisResult tool={Tool.Ping} content={host} result={result} />}
            </div>
        </div>
    );
};
