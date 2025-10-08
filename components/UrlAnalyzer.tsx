import React, { useState, useCallback } from 'react';
import { analyzeContent } from '../services/geminiService';
// Fix: Updated imports to only include necessary types for this component.
import { Tool, UrlAnalysisResult, HistoryItem } from '../types';
import { Loader } from './Loader';
import { AnalysisResult } from './AnalysisResult';

const UrlIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 absolute top-1/2 left-3 -translate-y-1/2 text-sentinel-gray" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
    </svg>
);

const URL_REGEX = /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/;

export const UrlAnalyzer: React.FC<{ onAnalysisComplete: (item: Omit<HistoryItem, 'id' | 'timestamp'>) => void }> = ({ onAnalysisComplete }) => {
    const [url, setUrl] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    // Fix: Specialized the state to only hold UrlAnalysisResult, which is what this component deals with.
    const [result, setResult] = useState<UrlAnalysisResult | null>(null);
    const [error, setError] = useState<string | null>(null);

    const handleAnalyze = useCallback(async () => {
        if (!url.trim()) {
            setError('Please enter a URL to analyze.');
            return;
        }
        if (!URL_REGEX.test(url)) {
            setError('Please enter a valid URL format (e.g., https://example.com).');
            return;
        }

        setIsLoading(true);
        setError(null);
        setResult(null);

        try {
            const analysisResult = await analyzeContent(Tool.URL, url);
            // Fix: Cast the result from analyzeContent to the more specific UrlAnalysisResult type to match the state.
            setResult(analysisResult as UrlAnalysisResult);
            onAnalysisComplete({
                tool: Tool.URL,
                content: url,
                result: analysisResult,
            });
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An unknown error occurred.');
        } finally {
            setIsLoading(false);
        }
    }, [url, onAnalysisComplete]);

    const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'Enter') {
            handleAnalyze();
        }
    };

    return (
        <div className="p-6">
            <h2 className="text-3xl font-bold text-white mb-2">Phishing URL Detector</h2>
            <p className="text-sentinel-gray mb-6">Enter a URL to generate a full domain intelligence report.</p>

            <div className="flex items-center gap-4">
                <div className="relative flex-grow">
                    <UrlIcon />
                    <input
                        type="text"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="https://example.com"
                        className="w-full bg-transparent border-0 border-b-2 border-sentinel-gray focus:border-sentinel-cyan text-white rounded-none p-3 pl-10 transition duration-300 focus:outline-none focus:ring-0"
                        disabled={isLoading}
                    />
                </div>
                <button
                    onClick={handleAnalyze}
                    disabled={isLoading || !url}
                    className="bg-sentinel-cyan text-sentinel-blue font-bold py-3 px-6 rounded-none hover:bg-opacity-80 transition duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center min-w-[150px]"
                >
                    {isLoading ? 'Analyzing...' : 'Scan URL'}
                </button>
            </div>

            {error && <div className="mt-4 text-center p-3 bg-sentinel-red/20 text-sentinel-red rounded-none">{error}</div>}
            
            <div className="mt-8">
                {isLoading && <Loader message="Generating Intelligence Report..."/>}
                {result && <AnalysisResult tool={Tool.URL} content={url} result={result} />}
            </div>
        </div>
    );
};
